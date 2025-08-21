import SessionTactic from "./tactics/session.js";
import SessionManager from "./sessionManager.js";
// import ConnectFramework from "./framework/connect.js";
import { Tactic } from "@identic-plus/tactic";

import type express = require("express");

interface SessionOptions {
  /**
   * Pause the request stream before deserializing the user
   * object from the session.  Defaults to `false`.  Should
   * be set to `true` in cases where middleware consuming the
   * request body is configured after identic and the
   * deserializeUser method is asynchronous.
   */
  pauseStream: boolean;
}

import type {
  AuthenticateOptions,
  AuthenticateTactic,
  AuthenticateCallback,
  AuthorizeCallback,
} from "./middleware/authenticate";

import type { Framework } from "./framework/framework";

type AuthorizeOptions = AuthenticateOptions;

import type { InitializeOptions } from "./middleware/initialize.js";
import { IncomingMessage } from "http";

type SerializerCallback<TID> = (error: any, id?: TID) => void;
type Serializer = (
  req: Express.Request | Express.User,
  user?: Express.User | SerializerCallback<any>,
  done?: SerializerCallback<any>
) => void | Promise<any>;

type DeserializerCallback = (
  error: any,
  user?: Express.User | false | null
) => void;
type Deserializer = (
  req: Express.Request | any,
  id?: any | DeserializerCallback,
  done?: DeserializerCallback
) => void | Promise<Express.User | false | null>;

class Authenticator<
  InitializeRet = express.Handler,
  AuthenticateRet = any,
  AuthorizeRet = AuthenticateRet,
> {
  _key: string;
  _tactics: Record<string, Tactic | undefined>;
  _serializers: Serializer[];
  _deserializers: Deserializer[];
  _infoTransformers: any[];
  _framework: Framework<InitializeRet, AuthenticateRet, AuthorizeRet>;
  _sm: SessionManager;
  _userProperty: string | undefined;

  /**
   * Create a new `Authenticator` object.
   *
   * @public
   * @class
   */
  constructor(
    framework: Framework<InitializeRet, AuthenticateRet, AuthorizeRet>
  ) {
    this._key = "identic";
    this._tactics = {};
    this._serializers = [];
    this._deserializers = [];
    this._infoTransformers = [];

    this._framework = framework;

    this.use(
      new SessionTactic({ key: this._key }, this.deserializeUser.bind(this))
    );
    this._sm = new SessionManager(
      { key: this._key },
      this.serializeUser.bind(this)
    );
  }

  // /**
  //  * Initialize authenticator.
  //  *
  //  * Initializes the `Authenticator` instance by creating the default `{@link SessionManager}`,
  //  * {@link Authenticator#use `use()`}'ing the default `{@link SessionTactic}`, and
  //  * adapting it to work as {@link https://github.com/senchalabs/connect#readme Connect}-style
  //  * middleware, which is also compatible with {@link https://expressjs.com/ Express}.
  //  *
  //  * @private
  //  */
  // _init() {
  //   this.framework(ConnectFramework());
  //   this.use(
  //     new SessionTactic({ key: this._key }, this.deserializeUser.bind(this))
  //   );
  //   this._sm = new SessionManager(
  //     { key: this._key },
  //     this.serializeUser.bind(this)
  //   );
  // }

  /**
   * Register a tactic for later use when authenticating requests.  The name
   * with which the tactic is registered is passed to {@link Authenticator#authenticate `authenticate()`}.
   *
   * @public
   * @param {string} [name=tactic.name] - Name of the tactic.  When specified,
   *          this value overrides the tactic's name.
   * @param {Tactic} tactic - Authentication tactic.
   * @returns {this}
   *
   * @example <caption>Register tactic.</caption>
   * identic.use(new GoogleTactic(...));
   *
   * @example <caption>Register tactic and override name.</caption>
   * identic.use('password', new LocalTactic(function(username, password, cb) {
   *   // ...
   * }));
   */
  use(tactic: Tactic): this;
  use(name: string, tactic: Tactic): this;
  use(name: string | Tactic, tactic?: Tactic) {
    let tacticName: string | undefined = undefined;
    if (!tactic && name && typeof name !== "string") {
      tactic = name;
      tacticName = tactic.name;
    }
    if (typeof name === "string") {
      tacticName = name;
    }
    if (!tacticName || typeof tacticName !== "string") {
      throw new Error("Authentication tactics must have a name");
    }

    this._tactics[tacticName] = tactic;
    return this;
  }

  /**
   * Deregister a tactic that was previously registered with the given name.
   *
   * In a typical application, the necessary authentication tactics are
   * registered when initializing the app and, once registered, are always
   * available.  As such, it is typically not necessary to call this function.
   *
   * @public
   * @param {string} name - Name of the strategy.
   * @returns {this}
   *
   * @example
   * passport.unuse('acme');
   */
  unuse(name: string): this {
    delete this._tactics[name];
    return this;
  }

  /**
   * Adapt this `Authenticator` to work with a specific framework.
   *
   * By default, Identic works as {@link https://github.com/senchalabs/connect#readme Connect}-style
   * middleware, which makes it compatible with {@link https://expressjs.com/ Express}.
   * For any app built using Express, there is no need to call this function.
   *
   * @public
   * @param {Object} fw
   * @returns {this}
   */
  framework<X, Y, Z>(fw: Framework<X, Y, Z>): Authenticator<X, Y, Z> {
    // this._framework = fw;
    return new Authenticator(fw);
  }

  /**
   * Create initialization middleware.
   *
   * Returns middleware that initializes Identic to authenticate requests.
   *
   * As of Passport v0.6.x, it is typically no longer necessary to use this middleware.  It
   * exists for compatiblity with apps built using previous versions of Passport,
   * in which this middleware was necessary.
   *
   * The primary exception to the above guidance is when using strategies that
   * depend directly on `passport@0.4.x` or earlier.  These earlier versions of
   * Passport monkeypatch Node.js `http.IncomingMessage` in a way that expects
   * certain Passport-specific properties to be available.  This middleware
   * provides a compatibility layer for this situation.
   *
   * @public
   * @param {Object} [options]
   * @param {string} [options.userProperty='user'] - Determines what property on
   *          `req` will be set to the authenticated user object.
   * @param {boolean} [options.compat=false] - When `true`, enables a compatibility
   *          layer for packages that depend on `passport@0.4.x` or earlier.
   * @returns {function}
   *
   * @example
   * app.use(identic.initialize());
   */
  initialize(options?: InitializeOptions): InitializeRet {
    options = options || ({} as InitializeOptions);
    return this._framework.initialize(this, options) as InitializeRet;
  }

  /**
   * Create authentication middleware.
   *
   * Returns middleware that authenticates the request by applying the given
   * strategy (or strategies).
   *
   * Examples:
   *
   *     identic.authenticate('local', function(err, user) {
   *       if (!user) { return res.redirect('/login'); }
   *       res.end('Authenticated!');
   *     })(req, res);
   *
   * @public
   * @param {string|string[]|Tactic} tactic
   * @param {Object} [options]
   * @param {boolean} [options.session=true]
   * @param {boolean} [options.keepSessionInfo=false]
   * @param {string} [options.failureRedirect]
   * @param {boolean|string|Object} [options.failureFlash=false]
   * @param {boolean|string} [options.failureMessage=false]
   * @param {boolean|string|Object} [options.successFlash=false]
   * @param {string} [options.successReturnToOrRedirect]
   * @param {string} [options.successRedirect]
   * @param {boolean|string} [options.successMessage=false]
   * @param {boolean} [options.failWithError=false]
   * @param {string} [options.assignProperty]
   * @param {boolean} [options.authInfo=true]
   * @param {function} [callback]
   * @returns {function}
   *
   * @example <caption>Authenticate username and password submitted via HTML form.</caption>
   * app.get('/login/password', identic.authenticate('local', { successRedirect: '/', failureRedirect: '/login' }));
   *
   * @example <caption>Authenticate bearer token used to access an API resource.</caption>
   * app.get('/api/resource', identic.authenticate('bearer', { session: false }));
   */
  authenticate(
    tactic: AuthenticateTactic,
    callback?: AuthenticateCallback | ((...args: any[]) => any)
  ): AuthenticateRet;
  authenticate(
    tactic: AuthenticateTactic,
    options: AuthenticateOptions,
    callback?: AuthenticateCallback | ((...args: any[]) => any)
  ): AuthenticateRet;
  authenticate(
    tactic: AuthenticateTactic,
    options?:
      | AuthenticateOptions
      | AuthenticateCallback
      | ((...args: any[]) => any),
    callback?: AuthenticateCallback | ((...args: any[]) => any)
  ): AuthenticateRet {
    return this._framework.authenticate(
      this,
      tactic,
      options,
      callback
    ) as AuthenticateRet;
  }

  /**
   * Create third-party service authorization middleware.
   *
   * Returns middleware that will authorize a connection to a third-party service.
   *
   * This middleware is identical to using {@link Authenticator#authenticate `authenticate()`}
   * middleware with the `assignProperty` option set to `'account'`.  This is
   * useful when a user is already authenticated (for example, using a username
   * and password) and they want to connect their account with a third-party
   * service.
   *
   * In this scenario, the user's third-party account will be set at
   * `req.account`, and the existing `req.user` and login session data will be
   * be left unmodified.  A route handler can then link the third-party account to
   * the existing local account.
   *
   * All arguments to this function behave identically to those accepted by
   * `{@link Authenticator#authenticate}`.
   *
   * @public
   * @param {string|string[]|Tactic} tactic
   * @param {Object} [options]
   * @param {function} [callback]
   * @returns {function}
   *
   * @example
   * app.get('/oauth/callback/twitter', passport.authorize('twitter'));
   */
  authorize(
    tactic: AuthenticateTactic,
    callback?: AuthorizeCallback | ((...args: any[]) => any)
  ): AuthorizeRet;
  authorize(
    tactic: AuthenticateTactic,
    options: AuthorizeOptions,
    callback?: AuthorizeCallback | ((...args: any[]) => any)
  ): AuthorizeRet;
  authorize(
    tactic: AuthenticateTactic,
    options?: AuthorizeOptions | AuthorizeCallback | ((...args: any[]) => any),
    callback?: AuthorizeCallback | ((...args: any[]) => any)
  ): AuthorizeRet {
    if (options && typeof options === "function") {
      callback = options;
      options = {} as AuthorizeOptions;
    }
    options = options || ({} as AuthorizeOptions);
    options.assignProperty = "account";

    const func = this._framework.authorize || this._framework.authenticate;
    return func(this, tactic, options, callback) as AuthorizeRet;
  }

  /**
   * Middleware that will restore login state from a session.
   *
   * Web applications typically use sessions to maintain login state between
   * requests.  For example, a user will authenticate by entering credentials into
   * a form which is submitted to the server.  If the credentials are valid, a
   * login session is established by setting a cookie containing a session
   * identifier in the user's web browser.  The web browser will send this cookie
   * in subsequent requests to the server, allowing a session to be maintained.
   *
   * If sessions are being utilized, and a login session has been established,
   * this middleware will populate `req.user` with the current user.
   *
   * Note that sessions are not strictly required for Identic to operate.
   * However, as a general rule, most web applications will make use of sessions.
   * An exception to this rule would be an API server, which expects each HTTP
   * request to provide credentials in an Authorization header.
   *
   * Examples:
   *
   *     app.use(connect.cookieParser());
   *     app.use(connect.session({ secret: 'keyboard cat' }));
   *     app.use(identic.initialize());
   *     app.use(identic.session());
   *
   * Options:
   *   - `pauseStream`      Pause the request stream before deserializing the user
   *                        object from the session.  Defaults to _false_.  Should
   *                        be set to true in cases where middleware consuming the
   *                        request body is configured after passport and the
   *                        deserializeUser method is asynchronous.
   *
   * @param {Object} options
   * @return {Function} middleware
   * @api public
   */
  session(options: SessionOptions): AuthenticateRet {
    return this.authenticate("session", options);
  }

  // TODO: Make session manager pluggable
  /*
  Authenticator.prototype.sessionManager = function(mgr) {
    this._sm = mgr;
    return this;
  }
  */

  /**
   * Registers a function used to serialize user objects into the session.
   *
   * Examples:
   *
   *     identic.serializeUser(async (user) => {
   *       return user.id;
   *     });
   */
  async serializeUser<TID>(
    fn: (
      user: Express.User,
      done?: SerializerCallback<TID>
    ) => void | Promise<TID>
  ): Promise<unknown>;
  /**
   * Registers a function used to serialize user objects into the session.
   *
   * Examples:
   *
   *     identic.serializeUser(async (user) => {
   *       return user.id;
   *     });
   */
  async serializeUser<TID, TR extends IncomingMessage = express.Request>(
    fn: (
      req: TR,
      user: Express.User,
      done?: SerializerCallback<TID>
    ) => void | Promise<TID>
  ): Promise<unknown>;
  /**
   * Private implementation that traverses the chain of serializers,
   * attempting to serialize a user.
   */
  async serializeUser<
    User extends Express.User = Express.User,
    Request extends IncomingMessage = express.Request,
  >(
    user: User,
    req: Request,
    done?: (err: any, serializedUser?: number | NonNullable<any>) => any
  ): Promise<number | NonNullable<any>>;
  /**
   * Private implementation that traverses the chain of serializers,
   * attempting to serialize a user.
   *
   * For backwards compatibility.
   */
  async serializeUser<User extends Express.User = Express.User>(
    user: User,
    done?: (err: any, serializedUser?: number | NonNullable<any>) => any
  ): Promise<number | NonNullable<any>>;
  /**
   * Registers a function used to serialize user objects into the session.
   *
   * Examples:
   *
   *     identic.serializeUser(async (user) => {
   *       return user.id;
   *     });
   *
   * @api public
   */
  async serializeUser<
    TID,
    TR extends IncomingMessage = express.Request,
    User extends Express.User = Express.User,
  >(
    fn:
      | ((
          req: TR | Express.User,
          user?: Express.User | SerializerCallback<TID>,
          done?: SerializerCallback<TID>
        ) => void | Promise<TID>)
      | User,
    req?: TR,
    done?: (err: any, serializedUser?: number | NonNullable<any>) => any
  ): Promise<number | NonNullable<any>> {
    if (typeof fn === "function") {
      return this._serializers.push(fn);
    }

    // private implementation that traverses the chain of serializers, attempting
    // to serialize a user
    const user = fn;

    // For Passport backwards compatibility
    if (typeof req === "function") {
      done = req;
      req = {} as TR;
    }

    const stack = this._serializers;
    return await (async function pass(
      i: number,
      err?: any,
      obj?: TID
    ): Promise<unknown> {
      // serializers use 'pass' as an error to skip processing
      if (err === "pass") {
        err = undefined;
      }
      // an error or serialized object was obtained, done
      if (err || obj || obj === 0) {
        if (typeof done === "function") {
          done(err, obj);
          return;
        }
        // Allow for awaiting this function
        if (err) {
          throw err;
        }
        return obj;
      }

      const layer = stack[i];
      if (!layer) {
        err = new Error("Failed to serialize user into session");
        if (typeof done === "function") {
          return done(err);
        }
        throw err;
      }

      return await new Promise(async (resolve, reject) => {
        let serializedRan = false;
        async function serialized(e: any, o?: TID) {
          if (!serializedRan) {
            serializedRan = true;
            try {
              resolve(await pass(i + 1, e, o));
            } catch (err) {
              reject(err);
            }
          }
        }

        try {
          const arity = layer.length;
          let ret: void | Promise<any>;
          if (arity === 3) {
            ret = layer(req as unknown as Express.Request, user, serialized);
          } else {
            ret = layer(user, serialized);
          }
          if (ret instanceof Promise) {
            serialized(null, await ret);
          }
        } catch (e) {
          serialized(e);
        }
      });
    })(0);
  }

  /**
   * Registers a function used to deserialize user objects out of the session.
   *
   * Examples:
   *
   *     identic.deserializeUser(async (id) => {
   *       const user = await User.findById(id);
   *       return user;
   *     });
   */
  async deserializeUser<TID>(
    fn: (
      id: TID,
      done?: DeserializerCallback
    ) => void | Promise<Express.User | false | null>
  ): Promise<unknown>;
  /**
   * Registers a function used to deserialize user objects out of the session.
   *
   * Examples:
   *
   *     identic.deserializeUser(async (id,) => {
   *       const user = await User.findById(id);
   *       return user;
   *     });
   */
  async deserializeUser<TID, TR extends IncomingMessage = express.Request>(
    fn: (
      req: TR,
      id: TID,
      done?: DeserializerCallback
    ) => void | Promise<Express.User | false | null>
  ): Promise<unknown>;
  /**
   * Private implementation that traverses the chain of deserializers,
   * attempting to deserialize a user.
   */
  async deserializeUser<Request extends IncomingMessage = express.Request>(
    serializedUser: NonNullable<unknown>,
    req: Request,
    done?: (err: any, user?: Express.User | false) => any
  ): Promise<Express.User | false>;
  /**
   * Private implementation that traverses the chain of deserializers,
   * attempting to deserialize a user.
   *
   * For backwards compatibility.
   */
  async deserializeUser<User extends Express.User = Express.User>(
    serializedUser: NonNullable<unknown>,
    done?: (err: any, user?: User | false) => any
  ): Promise<User | false>;
  /**
   * Registers a function used to deserialize user objects out of the session.
   *
   * Examples:
   *
   *     identic.deserializeUser(async (id) => {
   *       const user = await User.findById(id);
   *       return user;
   *     });
   *
   * @api public
   */
  async deserializeUser<TID, TR extends IncomingMessage = express.Request>(
    fn:
      | ((
          req: TR | TID,
          id?: TID | DeserializerCallback,
          done?: DeserializerCallback
        ) => void | Promise<Express.User | false | null>)
      | NonNullable<unknown>,
    req?: TR | ((err: any, user?: Express.User | false) => any),
    done?: (err: any, user?: Express.User | false) => any
  ): Promise<Express.User | false> {
    if (typeof fn === "function") {
      this._deserializers.push(fn as Deserializer);
      return false;
    }

    // private implementation that traverses the chain of deserializers,
    // attempting to deserialize a user
    const obj = fn;

    // For Passport backwards compatibility
    if (typeof req === "function") {
      done = req;
      req = {} as TR;
    }

    const stack = this._deserializers;
    return await (async function pass(
      i: number,
      err?: any,
      user?: Express.User | false | null
    ) {
      // deserializers use 'pass' as an error to skip processing
      if (err === "pass") {
        err = undefined;
      }
      // an error or deserialized user was obtained, done
      if ((err || user) && user !== null) {
        if (typeof done === "function") {
          return done(err, user);
        }
        // Allow for awaiting this function
        if (err) {
          throw err;
        }
        return user;
      }
      // a valid user existed when establishing the session, but that user has
      // since been removed
      if (user === null || user === false) {
        if (typeof done === "function") {
          return done(null, false);
        }
        // Allow for awaiting this function
        return false;
      }

      const layer = stack[i];
      if (!layer) {
        err = new Error("Failed to deserialize user out of session");
        if (typeof done === "function") {
          return done(err);
        }
        throw err;
      }

      return await new Promise(async (resolve, reject) => {
        let deserializedRan = false;
        async function deserialized(e: any, u?: Express.User | false | null) {
          if (!deserializedRan) {
            deserializedRan = true;
            try {
              resolve(await pass(i + 1, e, u));
            } catch (err) {
              reject(err);
            }
          }
        }

        try {
          const arity = layer.length;
          let ret: void | Promise<Express.User | false | null>;
          if (arity === 3) {
            ret = layer(req, obj, deserialized);
          } else {
            ret = layer(obj, deserialized);
          }
          if (ret instanceof Promise) {
            let retVal = await ret;
            let returnValue: Express.User | false | undefined;
            if (retVal === null) {
              returnValue = false;
            } else {
              returnValue = retVal;
            }
            deserialized(null, returnValue);
          }
        } catch (e) {
          deserialized(e);
        }
      });
    })(0);
  }

  /**
   * Registers a function used to transform auth info.
   *
   * In some circumstances authorization details are contained in authentication
   * credentials or loaded as part of verification.
   *
   * For example, when using bearer tokens for API authentication, the tokens may
   * encode (either directly or indirectly in a database), details such as scope
   * of access or the client to which the token was issued.
   *
   * Such authorization details should be enforced separately from authentication.
   * Because Identic deals only with the latter, this is the responsiblity of
   * middleware or routes further along the chain.  However, it is not optimal to
   * decode the same data or execute the same database query later.  To avoid
   * this, Identic accepts optional `info` along with the authenticated `user`
   * in a strategy's `success()` action.  This info is set at `req.authInfo`,
   * where said later middlware or routes can access it.
   *
   * Optionally, applications can register transforms to proccess this info,
   * which take effect prior to `req.authInfo` being set.  This is useful, for
   * example, when the info contains a client ID.  The transform can load the
   * client from the database and include the instance in the transformed info,
   * allowing the full set of client properties to be convieniently accessed.
   *
   * If no transforms are registered, `info` supplied by the strategy will be left
   * unmodified.
   *
   * Examples:
   *
   *     identic.transformAuthInfo(function(info, done) {
   *       Client.findById(info.clientID, function (err, client) {
   *         info.client = client;
   *         done(err, info);
   *       });
   *     });
   *
   * @api public
   */
  async transformAuthInfo(
    fn: (info: any, done?: (err: any, info: any) => void) => void | Promise<any>
  ): Promise<void>;
  /**
   * Private implementation that traverses the chain of transformers,
   * attempting to transform auth info.
   *
   * If no transformers are registered (or they all pass),
   * the default behavior is to use the un-transformed info as-is.
   */
  async transformAuthInfo<
    InitialInfo = unknown,
    Request extends IncomingMessage = express.Request,
  >(
    info: unknown,
    req: Request,
    done?: (
      err: any,
      transformedAuthInfo?: InitialInfo | NonNullable<unknown>
    ) => any
  ): Promise<void | InitialInfo | NonNullable<unknown>>;
  /**
   * Private implementation that traverses the chain of transformers,
   * attempting to transform auth info.
   *
   * If no transformers are registered (or they all pass),
   * the default behavior is to use the un-transformed info as-is.
   *
   * For backwards compatibility.
   */
  async transformAuthInfo<InitialInfo = unknown>(
    info: unknown,
    done?: (
      err: any,
      transformedAuthInfo?: InitialInfo | NonNullable<unknown>
    ) => any
  ): Promise<void | InitialInfo | NonNullable<unknown>>;

  async transformAuthInfo<
    InitialInfo = unknown,
    Request extends IncomingMessage = express.Request,
  >(
    fn:
      | ((
          info: any,
          done?: (err: any, info: any) => void
        ) => void | Promise<any>)
      | unknown,
    req?: Request,
    done?: (
      err: any,
      transformedAuthInfo?: InitialInfo | NonNullable<unknown>
    ) => any
  ): Promise<void | InitialInfo | NonNullable<unknown>> {
    if (typeof fn === "function") {
      return this._infoTransformers.push(fn);
    }

    // private implementation that traverses the chain of transformers,
    // attempting to transform auth info
    const info = fn;

    // For Passport backwards compatibility
    if (typeof req === "function") {
      done = req;
      req = undefined;
    }

    const stack = this._infoTransformers;
    return await (async function pass(
      i: number,
      err?: any,
      tinfo?: InitialInfo
    ) {
      // transformers use 'pass' as an error to skip processing
      if (err === "pass") {
        err = undefined;
      }
      // an error or transformed info was obtained, done
      if (err || tinfo) {
        if (typeof done === "function") {
          return done(err, tinfo);
        }
        // Allow for awaiting this function
        if (err) {
          throw err;
        }
        return tinfo;
      }

      const layer = stack[i];
      if (!layer) {
        // if no transformers are registered (or they all pass), the default
        // behavior is to use the un-transformed info as-is
        if (typeof done === "function") {
          return done(null, info as NonNullable<unknown>);
        }
        return info;
      }

      return await new Promise(async (resolve, reject) => {
        let transformedRan = false;
        async function transformed(e: any, t?: InitialInfo) {
          if (!transformedRan) {
            transformedRan = true;
            try {
              resolve(await pass(i + 1, e, t));
            } catch (err) {
              reject(err);
            }
          }
        }

        try {
          const arity = layer.length;
          let ret: any;
          if (arity === 1) {
            // sync
            ret = await layer(info);
          } else if (arity === 3) {
            ret = layer(req, info, transformed);
          } else {
            ret = await layer(info, transformed);
          }
          if (ret !== undefined) {
            transformed(null, ret);
          }
        } catch (e) {
          transformed(e);
        }
      });
    })(0);
  }

  /**
   * Return strategy with given `name`
   *
   * @param {String} name
   * @return {Tactic}
   * @api private
   */
  _tactic(name: string): Tactic | undefined {
    return this._tactics[name];
  }
}

export default Authenticator;
export { Authenticator };

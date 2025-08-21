import defaultPause from "pause";
import { Tactic } from "@identic-plus/tactic";
import { Request } from "express";
import { AuthenticateOptions } from "../middleware/authenticate.js";

import type express from "express";
import { IncomingMessage } from "http";

type DoneCallback = (err?: any, user?: Express.User | false | null) => void;
type DeserializeUserFunction<
  Request extends IncomingMessage = express.Request,
> = (
  serializedUser: NonNullable<unknown>,
  req: Request,
  done?: DoneCallback
) => void | Promise<Express.User | false | null>;

interface SessionTacticOptions {
  /**
   * Determines what property ("key") on
   * the session data where login session data is located.
   * The login session is stored and read from `req.session[key]`.
   * Default `'identic'`.
   */
  key: string;
}

let pause = defaultPause;
export function replaceSessionPauseFunction(newPause: typeof pause) {
  pause = newPause;
}

// type DeserializeUser = (
//   sessionKey: any,
//   req: Request,
//   callback?: (err: any, user: any) => void
// ) => any;

/**
 *  Create a new `SessionStrategy` object.
 *
 * An instance of this strategy is automatically used when creating an
 * `{@link Authenticator}`.  As such, it is typically unnecessary to create an
 * instance using this constructor.
 *
 * @classdesc This `Strategy` authenticates HTTP requests based on the contents
 * of session data.
 *
 * The login session must have been previously initiated, typically upon the
 * user interactively logging in using a HTML form.  During session initiation,
 * the logged-in user's information is persisted to the session so that it can
 * be restored on subsequent requests.
 *
 * Note that this strategy merely restores the authentication state from the
 * session, it does not authenticate the session itself.  Authenticating the
 * underlying session is assumed to have been done by the middleware
 * implementing session support.  This is typically accomplished by setting a
 * signed cookie, and verifying the signature of that cookie on incoming
 * requests.
 *
 * In {@link https://expressjs.com/ Express}-based apps, session support is
 * commonly provided by {@link https://github.com/expressjs/session `express-session`}
 * or {@link https://github.com/expressjs/cookie-session `cookie-session`}.
 *
 * @public
 * @class
 * @augments base.Strategy
 * @param {Object} [options]
 * @param {string} [options.key='identic'] - Determines what property ("key") on
 *          the session data where login session data is located.  The login
 *          session is stored and read from `req.session[key]`.
 * @param {function} deserializeUser - Function which deserializes user.
 */
class SessionTactic extends Tactic {
  _key: string;
  _deserializeUser: DeserializeUserFunction;

  constructor(deserializeUser: DeserializeUserFunction);
  constructor(
    options: SessionTacticOptions,
    deserializeUser: DeserializeUserFunction
  );
  constructor(
    options?: SessionTacticOptions | DeserializeUserFunction,
    deserializeUser?: DeserializeUserFunction
  ) {
    super();
    if (typeof options === "function") {
      deserializeUser = options as DeserializeUserFunction;
      options = undefined;
    }
    if (deserializeUser === undefined) {
      //   deserializeUser = () => {};
      throw new Error(
        "Must create SessionTactic with a deserializeUser function"
      );
    }
    options = options || ({} as SessionTacticOptions);

    this.name = "session";
    this._key = options.key || "identic";
    this._deserializeUser = deserializeUser;
  }

  override async authenticate(
    req: Request,
    options?: Pick<AuthenticateOptions, "pauseStream">
  ) {
    if (!req.session) {
      return this.error(
        new Error(
          "Login sessions require session support. Did you forget to use `express-session` middleware?"
        )
      );
    }
    options = options || {};

    let su: any;
    if (req.session[this._key]?.hasOwnProperty("user")) {
      su = req.session[this._key].user;
    }

    if (su || su === 0) {
      // NOTE: Stream pausing is desirable in the case where later middleware is
      //       listening for events emitted from request.  For discussion on the
      //       matter, refer to: https://github.com/jaredhanson/passport/pull/106

      // Might be able to remove stream pausing entirely with newer versions of Node (>= v0.10)

      const paused = options.pauseStream ? pause(req) : null;
      try {
        const user: Express.User | void | null | false = await new Promise(
          async (resolve, reject) => {
            let callbackRan = false;
            function callback(err: any, userInternal?: typeof user) {
              if (callbackRan) {
                return;
              }
              callbackRan = true;
              if (err) {
                reject(err);
              } else {
                resolve(userInternal);
              }
            }

            const ret = this._deserializeUser(su, req, callback);
            if (ret instanceof Promise) {
              try {
                let retVal = await ret;
                if (retVal === undefined) {
                  // If retVal was a promise that returned undefined, wait before trying to resolve the callback
                  setTimeout(() => {
                    callback(null, retVal);
                  }, 250);
                } else {
                  callback(null, retVal);
                }
              } catch (err) {
                callback(err);
              }
            }
          }
        );

        // let promiseCallback = (() => {
        //   let scopedResolve = (err: any, user?: Express.User | void | null | false): void => {
        //     throw new Error("scopedResolve called before being overridden");
        //   };
        //   const promiseHolder = new Promise((resolve, reject) => {
        //     scopedResolve = (err: any, user1?: Express.User | void | null | false): void => {
        //       if (err) {
        //         return reject(err);
        //       }
        //       resolve(user1);
        //     };
        //   });

        //   return {
        //     promise: promiseHolder,
        //     callback: scopedResolve,
        //   }
        // })();

        // const possibleUser = this._deserializeUser(su, req, promiseCallback.callback);

        // if (possibleUser instanceof Promise) {
        //   user = await possibleUser;
        // } else {
        //   user = await promiseCallback.promise as typeof user;
        // }

        if (!user) {
          delete req.session[this._key].user;
        } else {
          const property = req._userProperty || "user";
          req[property] = user;
        }
        this.pass();
        if (paused) {
          paused.resume();
        }
      } catch (err) {
        // if (paused) {
        //   paused.resume();
        // }
        return this.error(err);
      }
    } else {
      this.pass();
    }
  }
}

export default SessionTactic;
export { SessionTactic };

import type { Request, Response, NextFunction, Handler } from "express";
import type { Tactic, TacticFailure } from "@identic-plus/tactic";

import http from "node:http";
import * as IncomingMessageExt from "../http/request.js";
import AuthenticationError from "../errors/authenticationError.js";

export type AuthenticateCallback = (
  err: any,
  user?: Express.User | false | null,
  info?: object | string | Array<string | undefined>,
  status?: number | Array<number | undefined>
) => any;
export type AuthorizeCallback = AuthenticateCallback;

export interface AuthenticateOptions {
  authInfo?: boolean | undefined;
  /**
   * Assign the object provided by the verify callback to given property.
   */
  assignProperty?: string | undefined;
  /**
   * True to flash failure messages
   * or a string to use as a flash message for failures
   * (overrides any from the strategy itself).
   */
  failureFlash?: string | boolean | undefined;
  /**
   * True to store failure message in `req.session.messages`,
   * or a string to use as override message for failure.
   */
  failureMessage?: boolean | string | undefined;
  /**
   * After failed login, redirect to given URL.
   */
  failureRedirect?: string | undefined;
  failWithError?: boolean | undefined;
  keepSessionInfo?: boolean | undefined;
  /**
   * Save login state in session, defaults to `true`.
   */
  session?: boolean | undefined;
  scope?: string | string[] | undefined;
  /**
   * True to flash success messages
   * or a string to use as a flash message for success
   * (overrides any from the strategy itself).
   */
  successFlash?: string | boolean | undefined;
  /**
   * True to store success message in `req.session.messages`,
   * or a string to use as override message for success.
   */
  successMessage?: boolean | string | undefined;
  /**
   * After successful login, redirect to given URL.
   */
  successRedirect?: string | undefined;
  successReturnToOrRedirect?: string | undefined;
  state?: string | undefined;
  /**
   * Pause the request stream before deserializing the user
   * object from the session.  Defaults to `false`.  Should
   * be set to `true` in cases where middleware consuming the
   * request body is configured after passport and the
   * deserializeUser method is asynchronous.
   */
  pauseStream?: boolean | undefined;
  /**
   * Determines what property on `req`
   * will be set to the authenticated user object.
   * Default `'user'`.
   */
  userProperty?: string | undefined;
  passReqToCallback?: boolean | undefined;
  /**
   * **Note:** The availability of this property depends on the passport strategy you are using.
   * If not explicitly supported by the strategy or implemented by yourself, this property will be ignored.
   */
  prompt?: string | undefined;
}

export type AuthenticateTactic = Tactic | string | string[];

import type { Identic } from "../types/types.js";

type Failure = {
  challenge?: string | { type?: string; message?: any } | any;
  status?: any;
};

/**
 * Authenticates requests.
 *
 * Applies the `name`ed tactic (or tactics) to the incoming request, in
 * order to authenticate the request.  If authentication is successful, the user
 * will be logged in and populated at `req.user` and a session will be
 * established by default.  If authentication fails, an unauthorized response
 * will be sent.
 *
 * Options:
 *   - `session`          Save login state in session, defaults to _true_
 *   - `successRedirect`  After successful login, redirect to given URL
 *   - `successMessage`   True to store success message in
 *                        req.session.messages, or a string to use as override
 *                        message for success.
 *   - `successFlash`     True to flash success messages or a string to use as a flash
 *                        message for success (overrides any from the tactic itself).
 *   - `failureRedirect`  After failed login, redirect to given URL
 *   - `failureMessage`   True to store failure message in
 *                        req.session.messages, or a string to use as override
 *                        message for failure.
 *   - `failureFlash`     True to flash failure messages or a string to use as a flash
 *                        message for failures (overrides any from the tactic itself).
 *   - `assignProperty`   Assign the object provided by the verify callback to given property
 *
 * An optional `callback` can be supplied to allow the application to override
 * the default manner in which authentication attempts are handled.  The
 * callback has the following signature, where `user` will be set to the
 * authenticated user on a successful authentication attempt, or `false`
 * otherwise.  An optional `info` argument will be passed, containing additional
 * details provided by the tactic's verify callback - this could be information about
 * a successful authentication or a challenge message for a failed authentication.
 * An optional `status` argument will be passed when authentication fails - this could
 * be a HTTP response code for a remote authentication failure or similar.
 *
 *     app.get('/protected', function(req, res, next) {
 *       passport.authenticate('local', function(err, user, info, status) {
 *         if (err) { return next(err) }
 *         if (!user) { return res.redirect('/signin') }
 *         res.redirect('/account');
 *       })(req, res, next);
 *     });
 *
 * Note that if a callback is supplied, it becomes the application's
 * responsibility to log-in the user, establish a session, and otherwise perform
 * the desired operations.
 *
 * Examples:
 *
 *     passport.authenticate('local', { successRedirect: '/', failureRedirect: '/login' });
 *
 *     passport.authenticate('basic', { session: false });
 *
 *     passport.authenticate('twitter');
 *
 * @param {Tactic|String|Array} tactic
 * @param {Object} options
 * @param {Function} callback
 * @return {Function}
 * @api public
 */
function authenticate(
  identic: Identic,
  name: AuthenticateTactic,
  options?: AuthenticateOptions | AuthenticateCallback,
  callback?: AuthenticateCallback
): Handler {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }
  options = options || {};

  let multi = true;

  let tactics: AuthenticateTactic | Tactic[] = name;

  // Cast `name` to an array, allowing authentication to pass through a chain of
  // tactics.  The first tactic to succeed, redirect, or error will halt
  // the chain.  Authentication failures will proceed through each tactic in
  // series, ultimately failing if all tactics fail.
  //
  // This is typically used on API endpoints to allow clients to authenticate
  // using their preferred choice of Basic, Digest, token-based schemes, etc.
  // It is not feasible to construct a chain of multiple tactics that involve
  // redirection (for example both Facebook and Twitter), since the first one to
  // redirect will halt the chain.
  if (!Array.isArray(tactics)) {
    // The TypeScript error checker gets mad if this isn't here
    if (typeof tactics === "string") {
      tactics = [tactics];
    } else {
      tactics = [tactics];
    }
    multi = false;
  }

  return function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    req.login = req.logIn = req.logIn || IncomingMessageExt.logIn;
    req.logout = req.logOut = req.logOut || IncomingMessageExt.logOut;
    req.isAuthenticated =
      req.isAuthenticated || IncomingMessageExt.isAuthenticated;
    req.isUnauthenticated =
      req.isUnauthenticated || IncomingMessageExt.isUnauthenticated;

    req._sessionManager = identic._sm;

    // accumulator for failures from each tactic in the chain
    const failures: Failure[] = [];

    const allFailed = () => {
      if (typeof callback === "function") {
        if (!multi && failures[0]) {
          return callback(
            null,
            false,
            failures[0].challenge,
            failures[0].status
          );
        } else {
          const challenges = failures.map((f) => f.challenge);
          const statuses = failures.map((f) => f.status);
          return callback(null, false, challenges, statuses);
        }
      }

      // Tactics are ordered by priority.  For the purpose of flashing a
      // message, the first failure will be displayed.
      let failure: Failure = failures[0] || {};
      let challenge: Failure["challenge"] = failure.challenge || {};
      let msg: any;

      if (options.failureFlash) {
        let flash: typeof options.failureFlash | { type?: any; message?: any } =
          options.failureFlash;
        if (typeof flash === "string") {
          flash = { type: "error", message: flash };
        }
        if (typeof flash !== "boolean") {
          flash.type = flash.type || "error";
        } else {
          flash = {};
        }

        const type: string = flash.type || challenge.type || "error";
        msg = flash.message || challenge.message || challenge;
        if (typeof msg === "string") {
          req.flash(type, msg);
        }
      }

      if (options.failureMessage) {
        msg = options.failureMessage;
        if (typeof msg === "boolean") {
          msg = challenge.message || challenge;
        }
        if (typeof msg === "string") {
          req.session.messages = req.session.messages || [];
          req.session.messages.push(msg);
        }
      }

      if (options.failureRedirect) {
        return res.redirect(options.failureRedirect);
      }

      // When failure handling is not delegated to the application, the default
      // is to respond with 401 Unauthorized.  Note that the WWW-Authenticate
      // header will be set according to the tactics in use (see
      // actions#fail).  If multiple tactics failed, each of their challenges
      // will be included in the response.
      const rchallenge: string[] = [];
      let rstatus: Failure["status"], status: Failure["status"];

      failures.forEach((failure) => {
        challenge = failure.challenge;
        status = failure.status;

        rstatus = rstatus || status;
        if (typeof challenge === "string") {
          rchallenge.push(challenge);
        }
      });

      res.statusCode = rstatus || 401;
      if (res.statusCode == 401 && rchallenge.length) {
        res.setHeader("WWW-Authenticate", rchallenge);
      }
      if (options.failWithError) {
        return next(
          new AuthenticationError(http.STATUS_CODES[res.statusCode], rstatus)
        );
      }
      res.end(http.STATUS_CODES[res.statusCode]);
    };

    (function attempt(i: number) {
      const layer = tactics[i];
      // If no more tactics exist in the chain, authentication has failed.
      if (!layer) {
        return allFailed();
      }

      // Get the tactic, which will be used as prototype from which to create
      // a new instance.  Action functions will then be bound to the tactic
      // within the context of the HTTP request/response pair.
      let tactic: Tactic, prototype;
      if (typeof layer !== "string") {
        //&& typeof layer.authenticate === "function"
        tactic = layer;
      } else {
        prototype = identic._tactic(layer);
        if (!prototype) {
          return next(new Error(`Unknown authentication tactic "${layer}"`));
        }

        // console.log("Prototype in 'middleware/authenticate.ts':", prototype);
        tactic = Object.create(prototype);
      }

      // ----- BEGIN TACTIC AUGMENTATION -----
      // Augment the new tactic instance with action functions.  These action
      // functions are bound via closure the the request/response pair.  The end
      // goal of the tactic is to invoke *one* of these action methods, in
      // order to indicate successful or failed authentication, redirect to a
      // third-party identity provider, etc.
      /**
       * Authenticate `user`, with optional `info`.
       *
       * Tactics should call this function to successfully authenticate a
       * user.  `user` should be an object supplied by the application after it
       * has been given an opportunity to verify credentials.  `info` is an
       * optional argument containing additional user information.  This is
       * useful for third-party authentication tactics to pass profile
       * details.
       *
       * @param {Object} user
       * @param {Object} info
       * @api public
       */
      tactic.success = async (
        user: Express.User,
        info?: Record<string, any>
      ) => {
        if (callback) {
          return callback(null, user, info);
        }

        info = info || {};
        let msg: any;

        if (options.successFlash) {
          let flash:
            | typeof options.successFlash
            | { type?: any; message?: any } = options.successFlash;
          if (typeof flash === "string") {
            flash = { type: "success", message: flash };
          }
          if (typeof flash !== "boolean") {
            flash.type = flash.type || "success";
          } else {
            flash = {};
          }

          const type = flash.type || info.type || "success";
          msg = flash.message || info.message || info;
          if (typeof msg === "string") {
            req.flash(type, msg);
          }
        }

        if (options.successMessage) {
          msg = options.successMessage;
          if (typeof msg === "boolean") {
            msg = info.message || info;
          }
          if (typeof msg === "string") {
            req.session.messages = req.session.messages || [];
            req.session.messages.push(msg);
          }
        }

        if (options.assignProperty) {
          req[options.assignProperty] = user;
          if (options.authInfo !== false) {
            try {
              const tinfo = await identic.transformAuthInfo(info, req);
              req.authInfo = tinfo;
              next();
            } catch (err) {
              next(err);
            }
          } else {
            next();
          }
          return;
        }

        try {
          const loginPromiseArray: Promise<any>[] = [];
          loginPromiseArray.push(
            new Promise((resolve, reject) => {
              const loginPromise = req.logIn(
                user,
                options,
                (err: any, result?: any) => {
                  if (err) {
                    reject(err);
                  } else {
                    resolve(result);
                  }
                }
              );
              if (loginPromise instanceof Promise) {
                loginPromiseArray.push(loginPromise);
                resolve(null);
              }
            })
          );
          await Promise.all(loginPromiseArray);

          const complete = () => {
            if (options.successReturnToOrRedirect) {
              let url = options.successReturnToOrRedirect;
              if (req.session && req.session.returnTo) {
                url = req.session.returnTo;
                delete req.session.returnTo;
              }
              if (typeof url === "string") {
                return res.redirect(url);
              }
            }

            if (options.successRedirect) {
              return res.redirect(options.successRedirect);
            }

            next();
          };

          if (options.authInfo !== false) {
            try {
              const tinfo = await identic.transformAuthInfo(info, req);
              req.authInfo = tinfo;
              complete();
            } catch (err) {
              next(err);
            }
          } else {
            complete();
          }
        } catch (err) {
          next(err);
        }
      };

      /**
       * Fail authentication, with optional `challenge` and `status`, defaulting
       * to 401.
       *
       * Tactics should call this function to fail an authentication attempt.
       *
       * @param {String} challenge
       * @param {Number} status
       * @api public
       */
      tactic.fail = (
        challenge?: TacticFailure | string | number,
        status?: number
      ) => {
        if (typeof challenge === "number") {
          status = challenge;
          challenge = undefined;
        }

        // push this failure into the accumulator and attempt authentication
        // using the next tactic
        failures.push({ challenge, status });
        attempt(i + 1);
      };

      tactic.redirect = (url: string, status?: number) => {
        // res.redirect(status || 302, url);
        res.statusCode = status || 302;
        res.setHeader("Location", url);
        res.setHeader("Content-Length", "0");
        res.end();
      };

      /**
       * Pass without making a success or fail decision.
       *
       * Under most circumstances, Tactics should not need to call this
       * function.  It exists primarily to allow previous authentication state
       * to be restored, for example from an HTTP session.
       *
       * @api public
       */
      tactic.pass = () => {
        next();
      };

      /**
       * Internal error while performing authentication.
       *
       * Tactics should call this function when an internal error occurs
       * during the process of performing authentication; for example, if the
       * user directory is not available.
       *
       * @param {Error} err
       * @api public
       */
      tactic.error = (err: any) => {
        if (callback) {
          return callback(err);
        }

        next(err);
      };

      // ----- END TACTIC AUGMENTATION -----

      tactic.authenticate(req, options);
    })(0);
  };
}

export default authenticate;
export { authenticate };

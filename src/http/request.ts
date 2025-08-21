import { Request } from "express";
type DoneCallback = (err?: any) => void;

export interface LogOutOptions {
  keepSessionInfo?: boolean;
}

export interface LogInOptions extends LogOutOptions {
  /**
   * Save login state in session, defaults to `true`.
   */
  session?: boolean;
}

import type {
  AuthenticatedRequest,
  UnauthenticatedRequest,
} from "../types/types";

/**
 * Initiate a login session for `user`.
 *
 * Options:
 *   - `session`  Save login state in session, defaults to _true_
 *
 * Examples:
 *
 *     req.logIn(user, { session: false });
 *
 *     req.logIn(user, function(err) {
 *       if (err) { throw err; }
 *       // session saved
 *     });
 *
 * @param {User} user
 * @param {Object} options
 * @param {Function} done
 * @api public
 */
async function logIn(
  this: Request,
  user: Express.User,
  done?: DoneCallback
): Promise<void>;
async function logIn(
  this: Request,
  user: Express.User,
  options: LogInOptions,
  done?: DoneCallback
): Promise<void>;
async function logIn(
  this: Request,
  user: Express.User,
  options?: LogInOptions | DoneCallback,
  done?: DoneCallback
) {
  if (typeof options === "function") {
    done = options as DoneCallback;
    options = {} as LogInOptions;
  }
  options = options || ({} as LogInOptions);

  const property: string = this._userProperty || "user";
  const session = options.session === undefined ? true : options.session;

  this[property] = user;
  if (session && this._sessionManager) {
    try {
      await this._sessionManager.logIn(this, user, options);
      if (typeof done === "function") {
        // Callback was provided and the function executed successfully
        done();
      }
    } catch (err) {
      this[property] = null;
      if (typeof done === "function") {
        // Callback was provided and the function failed
        return done(err);
      }
      throw err;
    }
  } else if (typeof done === "function") {
    done();
  }
}

/**
 * Terminate an existing login session.
 *
 * @api public
 */
async function logOut(
  options: LogOutOptions,
  done?: DoneCallback
): Promise<void>;
async function logOut(done?: DoneCallback): Promise<void>;
async function logOut(
  this: Request,
  options?: LogOutOptions | DoneCallback,
  done?: DoneCallback
) {
  if (typeof options === "function") {
    done = options as DoneCallback;
    options = {} as LogOutOptions;
  }
  options = options || ({} as LogOutOptions);

  const property = this._userProperty || "user";

  this[property] = null;
  if (this._sessionManager) {
    try {
      await this._sessionManager.logOut(this, options);
    } catch (err) {
      if (typeof done === "function") {
        return done(err);
      }
      throw err;
    }
  }
  if (typeof done === "function") {
    done();
  }
}

/**
 * Test if request is authenticated.
 *
 * @return {Boolean}
 * @api public
 */
function isAuthenticated(this: Request): this is AuthenticatedRequest {
  const property: string = this._userProperty || "user";
  return this[property] ? true : false;
}

/**
 * Test if request is unauthenticated.
 *
 * @return {Boolean}
 * @api public
 */
function isUnauthenticated(this: Request): this is UnauthenticatedRequest {
  return !this.isAuthenticated();
}

export {
  logIn,
  logIn as login,
  logOut,
  logOut as logout,
  isAuthenticated,
  isUnauthenticated,
};

import { Request } from "express";
import merge from "./utils/merge.js";
import { LogInOptions, LogOutOptions } from "./http/request.js";

export type SerializeUser = (
  fn: any,
  req: Request,
  done?: any
) => void | Promise<any>;

class SessionManager {
  _key: string;
  _serializeUser: SerializeUser;

  constructor(
    options?: Record<string, any> | SerializeUser,
    serializeUser?: SerializeUser
  ) {
    if (typeof options === "function") {
      serializeUser = options as SerializeUser;
      options = undefined;
    }
    if (serializeUser === undefined) {
      throw new Error(
        "Must create SessionTactic with a deserializeUser function"
      );
    }
    options = options || {};

    this._key = options.key || "identic";
    this._serializeUser = serializeUser;
  }

  async logIn(
    req: Request,
    user: any,
    options?: LogInOptions,
    callback?: (err?: any) => void
  ) {
    options = options || {};

    if (!req.session) {
      const err = new Error(
        "Login sessions require session support. Did you forget to use `express-session` middleware?"
      );
      if (typeof callback === "function") {
        callback(err);
        return;
      }
      throw err;
    }

    const prevSession = req.session;

    // regenerate the session, which is good practice to help
    // guard against forms of session fixation
    await new Promise(async (resolve: (value: void) => void, reject) => {
      req.session.regenerate(async (err) => {
        if (err) {
          if (typeof callback === "function") {
            callback(err);
            return;
          }
          return reject(err);
        }
        try {
          const obj = await new Promise(async (resolve, reject) => {
            let callbackRan = false;
            function callback(err: any, obj?: any) {
              if (!callbackRan) {
                callbackRan = true;
                if (err) {
                  reject(err);
                } else {
                  resolve(obj);
                }
              }
            }

            const obj = this._serializeUser(user, req, callback);

            if (obj instanceof Promise) {
              try {
                callback(null, await obj);
              } catch (err) {
                callback(err);
              }
            }
          });

          if (options.keepSessionInfo) {
            merge(req.session, prevSession);
          }
          if (!req.session[this._key]) {
            req.session[this._key] = {};
          }
          // store user information in session, typically a user id
          req.session[this._key].user = obj;
          // save the session before redirection to ensure page
          // load does not happen before session is saved
          req.session.save((err) => {
            if (err) {
              if (typeof callback === "function") {
                callback(err);
                return;
              }
              return reject(err);
            }
            if (typeof callback === "function") {
              callback();
              return;
            }
            resolve();
          });
        } catch (err) {
          if (typeof callback === "function") {
            callback(err);
            return;
          }
          reject(err);
        }
      });
    });
  }

  async logOut(
    req: Request,
    options?: LogOutOptions,
    callback?: (err?: any) => void
  ) {
    options = options || {};

    if (!req.session) {
      const err = new Error(
        "Login sessions require session support. Did you forget to use `express-session` middleware?"
      );
      if (typeof callback === "function") {
        callback(err);
        return;
      }
      throw err;
    }

    // clear the user from the session object and save.
    // this will ensure that re-using the old session id
    // does not have a logged in user
    if (req.session[this._key]) {
      delete req.session[this._key].user;
    }
    const prevSession = req.session;

    await new Promise(async (resolve: (value: void) => void, reject) => {
      req.session.save(async (err) => {
        if (err) {
          if (typeof callback === "function") {
            callback(err);
            return;
          }
          return reject(err);
        }

        // regenerate the session, which is good practice to help
        // guard against forms of session fixation
        req.session.regenerate((err) => {
          if (err) {
            if (typeof callback === "function") {
              callback(err);
              return;
            }
            return reject(err);
          }
          if (options.keepSessionInfo) {
            merge(req.session, prevSession);
          }
          if (typeof callback === "function") {
            callback();
            return;
          }
          resolve();
        });
      });
    });
  }
}

export default SessionManager;
export { SessionManager };

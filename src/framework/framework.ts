import type Authenticator from "../authenticator";

import type { AuthenticateTactic } from "../middleware/authenticate";

export class Framework<
  InitializeRet = any,
  AuthenticateRet = any,
  AuthorizeRet = AuthenticateRet,
> {
  constructor() {}
  /**
   * Identic initialization.
   *
   * Intializes Identic for incoming requests, allowing authentication tactics
   * to be applied.
   *
   * If sessions are being utilized, applications must set up Identic with
   * functions to serialize a user into and out of a session.  For example, a
   * common pattern is to serialize just the user ID into the session (due to the
   * fact that it is desirable to store the minimum amount of data in a session).
   * When a subsequent request arrives for the session, the full User object can
   * be loaded from the database by ID.
   *
   * Note that additional middleware is required to persist login state, so we
   * must use the `connect.session()` middleware _before_ `identic.initialize()`.
   *
   * If sessions are being used, this middleware must be in use by the
   * Connect/Express application for Identic to operate.  If the application is
   * entirely stateless (not using sessions), this middleware is not necessary,
   * but its use will not have any adverse impact.
   *
   * Examples:
   *
   *     app.use(connect.cookieParser());
   *     app.use(connect.session({ secret: 'keyboard cat' }));
   *     app.use(identic.initialize());
   *     app.use(identic.session());
   *
   *     identic.serializeUser((user) => {
   *       return user.id;
   *     });
   *
   *     identic.deserializeUser(async (id) => {
   *       const user = await User.findById(id);
   *       return user;
   *     });
   */
  initialize(
    identic: Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>,
    options?: any
  ): (...args: any[]) => InitializeRet {
    throw new Error("Framework#initialize must be overridden");
  }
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
   *   - `session`          Save login state in session, defaults to `true`.
   *   - `successRedirect`  After successful login, redirect to given URL.
   *   - `successMessage`   True to store success message in
   *                        `req.session.messages`, or a string to use as override
   *                        message for success.
   *   - `successFlash`     True to flash success messages or a string to use as a flash
   *                        message for success (overrides any from the strategy itself).
   *   - `failureRedirect`  After failed login, redirect to given URL.
   *   - `failureMessage`   True to store failure message in
   *                        `req.session.messages`, or a string to use as override
   *                        message for failure.
   *   - `failureFlash`     True to flash failure messages or a string to use as a flash
   *                        message for failures (overrides any from the strategy itself).
   *   - `assignProperty`   Assign the object provided by the verify callback to given property.
   *
   * An optional `callback` can be supplied to allow the application to override
   * the default manner in which authentication attempts are handled.  The
   * callback has the following signature, where `user` will be set to the
   * authenticated user on a successful authentication attempt, or `false`
   * otherwise.  An optional `info` argument will be passed, containing additional
   * details provided by the strategy's verify callback - this could be information about
   * a successful authentication or a challenge message for a failed authentication.
   * An optional `status` argument will be passed when authentication fails - this could
   * be a HTTP response code for a remote authentication failure or similar.
   *
   *     app.get('/protected', function(req, res, next) {
   *       identic.authenticate('local', function(err, user, info, status) {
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
   *     identic.authenticate('local', { successRedirect: '/', failureRedirect: '/login' });
   *
   *     identic.authenticate('basic', { session: false });
   *
   *     identic.authenticate('twitter');
   */
  authenticate(
    identic: Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>,
    name: AuthenticateTactic,
    options?: any,
    callback?: (...args: any[]) => any
  ): (...args: any[]) => AuthenticateRet {
    throw new Error("Framework#authenticate must be overridden");
  }
  /**
   * Create third-party service authorization middleware.
   *
   * Returns middleware that will authorize a connection to a third-party service.
   *
   * This middleware is identical to using {@link Authenticator.authenticate `authenticate()`}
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
   * {@link Authenticator.authenticate `Authenticator.authenticate`}.
   *
   * @example
   * app.get('/oauth/callback/twitter', passport.authorize('twitter'));
   */
  authorize?(
    identic: Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>,
    name: AuthenticateTactic,
    options?: any,
    callback?: (...args: any[]) => any
  ): (...args: any[]) => AuthorizeRet;
}

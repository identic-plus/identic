import initialize from "../middleware/initialize";
import authenticate, { AuthenticateTactic } from "../middleware/authenticate";

import type express = require("express");

import { Framework } from "./framework";
import type Authenticator from "../authenticator";

/**
 * Framework support for Connect/Express.
 *
 * This module provides support for using Identic with Express.  It exposes
 * middleware that conform to the `fn(req, res, next)` signature.
 *
 * @return {Object}
 * @api protected
 */
class ConnectFramework<
  InitializeRet extends express.Handler = express.Handler,
  AuthenticateRet = any,
  AuthorizeRet = AuthenticateRet,
> extends Framework<InitializeRet, AuthenticateRet, AuthorizeRet> {
  constructor() {
    super();
  }

  override initialize(
    identic: Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>,
    options?: any
  ): (...args: any[]) => InitializeRet {
    return initialize(identic, options);
  }

  override authenticate(
    identic: Authenticator<InitializeRet, AuthenticateRet, AuthorizeRet>,
    name: AuthenticateTactic,
    options?: any,
    callback?: (...args: any[]) => any
  ): (...args: any[]) => any {
    return authenticate(identic, name, options, callback);
  }
}

export default ConnectFramework;
export { ConnectFramework };

// export default function (): Framework {
//   return {
//     initialize,
//     authenticate,
//   };
// }

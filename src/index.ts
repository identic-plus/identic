import Identic from "./authenticator.js";
import SessionTactic from "./tactics/session.js";
import ConnectFramework from "./framework/connect.js";

import { Tactic } from "@identic-plus/tactic";

/**
 * Export default singleton.
 *
 * @api public
 */
const identic = new Identic(new ConnectFramework());
export default identic;

type NoConstructor<T> = Pick<T, keyof T>;
const tactics: Record<string, NoConstructor<typeof Tactic>> = {
  SessionTactic,
};

/**
 * Expose constructors and tactics.
 */
export {
  identic,
  Identic,
  Identic as Authenticator,
  Tactic,
  tactics,
  ConnectFramework,
};

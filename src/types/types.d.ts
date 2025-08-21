import "express-session";

import type { IncomingMessage } from "http";
import { Request } from "express";

import type { Tactic } from "@identic-plus/tactic";

import express = require("express");
import SessionTactic from "../tactics/session";

import type { Authenticator } from "../authenticator";

export type Identic = Authenticator;

declare module "express-session" {
  interface SessionData {
    messages: any[];
    [key: string]: any;
  }
}

declare global {
  namespace Express {
    export interface AuthInfo {}
    export interface User {}

    interface Request {
      _userProperty: string;
      _sessionManager: SessionManager;

      authInfo?: AuthInfo | undefined;
      user?: Express.User | undefined;

      logIn(this: Request, user: User, done?: DoneCallback): Promise<void>;
      logIn(
        this: Request,
        user: User,
        options: LogInOptions,
        done?: DoneCallback
      ): Promise<void>;
      login(this: Request, user: User, done?: DoneCallback): Promise<void>;
      login(
        this: Request,
        user: User,
        options: LogInOptions,
        done?: DoneCallback
      ): Promise<void>;

      logOut(options: LogOutOptions, done?: DoneCallback): Promise<void>;
      logOut(done?: DoneCallback): Promise<void>;
      logout(options: LogOutOptions, done?: DoneCallback): Promise<void>;
      logout(done?: DoneCallback): Promise<void>;

      isAuthenticated(this: Request): this is AuthenticatedRequest;
      isUnauthenticated(this: Request): this is UnauthenticatedRequest;

      flash: (type: any, msg: any) => any;

      _passport?: Record<string, any>;
      [key: string]: Express.User | null | undefined;
    }
  }
}

declare module "express" {
  interface Request {
    _userProperty: string;
    _sessionManager: SessionManager;

    authInfo?: AuthInfo | undefined;
    user?: Express.User | undefined;

    logIn(this: Request, user: User, done?: DoneCallback): Promise<void>;
    logIn(
      this: Request,
      user: User,
      options: LogInOptions,
      done?: DoneCallback
    ): Promise<void>;
    login(this: Request, user: User, done?: DoneCallback): Promise<void>;
    login(
      this: Request,
      user: User,
      options: LogInOptions,
      done?: DoneCallback
    ): Promise<void>;

    logOut(options: LogOutOptions, done?: DoneCallback): Promise<void>;
    logOut(done?: DoneCallback): Promise<void>;
    logout(options: LogOutOptions, done?: DoneCallback): Promise<void>;
    logout(done?: DoneCallback): Promise<void>;

    isAuthenticated(this: Request): this is AuthenticatedRequest;
    isUnauthenticated(this: Request): this is UnauthenticatedRequest;

    flash: (type: any, msg: any) => any;

    _passport?: Record<string, any>;
    [key: string]: Express.User | null | undefined;
  }
}

export interface AuthenticatedRequest extends Request {
  user: User;
}
export interface UnauthenticatedRequest extends Request {
  user?: undefined;
}

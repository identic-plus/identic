
# Identic

Identic is [Express](https://expressjs.com/)-compatible authentication
middleware for [Node.js](https://nodejs.org/). Identic is a fork of [Passport](https://www.passportjs.org/) that has been rewritten in TypeScript with support for async functions.

Identic's sole purpose is to authenticate requests, which it does through an
extensible set of plugins known as _tactics_ (Called strategies in Passport).  Identic does not mount
routes or assume any particular database schema, which maximizes flexibility and
allows application-level decisions to be made by the developer.  The API is
simple: you provide Identic a request to authenticate, and Identic provides
hooks for controlling what occurs when authentication succeeds or fails.


## Install

```sh
npm install identic
```

## Usage

#### Tactics

Identic uses the concept of tactics to authenticate requests.  Tactics
can range from verifying username and password credentials, delegated
authentication using [OAuth](https://oauth.net/) (for example, via [Facebook](https://www.facebook.com/)
or [Twitter](https://twitter.com/)), or federated authentication using [OpenID](https://openid.net/).

Before authenticating requests, the tactic (or tactics) used by an
application must be configured.

```javascript
identic.use(new LocalStrategy(
  (username, password, done) => {
    User.findOne({ username: username }, (err, user) => {
      if (err) { return done(err); }
      if (!user) { return done(null, false); }
      if (!user.verifyPassword(password)) { return done(null, false); }
      return done(null, user);
    });
  }
));
```

There are 480+ Passport strategies, most of which should be compatible with Identic. Find the ones you want at: [passportjs.org](https://passportjs.org)

#### Sessions

Identic will maintain persistent login sessions.  In order for persistent
sessions to work, the authenticated user must be serialized to the session, and
deserialized when subsequent requests are made.

Identic does not impose any restrictions on how your user records are stored.
Instead, you provide functions to Identic which implements the necessary
serialization and deserialization logic.  In a typical application, this will be
as simple as serializing the user ID, and finding the user by ID when
deserializing.

```javascript
identic.serializeUser(async (user) => {
  return user.id;
});

identic.deserializeUser(async (id) => {
  const user = await User.findById(id);
  // Errors are automatically caught by Identic
  // If you don't need custom error handling, you don't have to catch errors
  return user;
});
```

#### Middleware

To use Identic in an [Express](http://expressjs.com/) or
[Connect](http://senchalabs.github.com/connect/)-based application, configure it
with the required `identic.initialize()` middleware.  If your application uses
persistent login sessions (recommended, but not required), `identic.session()`
middleware must also be used.

```javascript
const app = express();
app.use(express.static(__dirname + "/../../public"));
app.use(require("cookie-parser")());
app.use(express.urlencoded({ extended: true }));
app.use(require("express-session")({ secret: "keyboard cat", resave: true, saveUninitialized: true }));
app.use(identic.initialize());
app.use(identic.session());
```

#### Authenticate Requests

Identic provides an `authenticate()` function, which is used as route
middleware to authenticate requests.

```javascript
app.post("/login", 
  identic.authenticate("local", { failureRedirect: "/login" }),
  (req, res) => {
    res.redirect('/');
  });
```

## Strategies

Passport has a comprehensive set of **over 480** authentication strategies (called Tactics in Identic)
covering social networking, enterprise integration, API services, and more. Most Passport strategies should be compatible with Identic.

## Search all strategies

There is a **Strategy Search** at [passportjs.org](https://passportjs.org)

The following table lists commonly used strategies:

|Strategy                                                       | Protocol                 |Developer                                       |
|---------------------------------------------------------------|--------------------------|------------------------------------------------|
|[Local](https://github.com/jaredhanson/passport-local)         | HTML form                |[Jared Hanson](https://github.com/jaredhanson)  |
|[OpenID](https://github.com/jaredhanson/passport-openid)       | OpenID                   |[Jared Hanson](https://github.com/jaredhanson)  |
|[BrowserID](https://github.com/jaredhanson/passport-browserid) | BrowserID                |[Jared Hanson](https://github.com/jaredhanson)  |
|[Facebook](https://github.com/jaredhanson/passport-facebook)   | OAuth 2.0                |[Jared Hanson](https://github.com/jaredhanson)  |
|[Google](https://github.com/jaredhanson/passport-google)       | OpenID                   |[Jared Hanson](https://github.com/jaredhanson)  |
|[Google](https://github.com/jaredhanson/passport-google-oauth) | OAuth / OAuth 2.0        |[Jared Hanson](https://github.com/jaredhanson)  |
|[Twitter](https://github.com/jaredhanson/passport-twitter)     | OAuth                    |[Jared Hanson](https://github.com/jaredhanson)  |
|[Azure Active Directory](https://github.com/AzureAD/passport-azure-ad)     | OAuth 2.0 / OpenID / SAML  |[Azure](https://github.com/azuread)  |

## Examples

- For a complete, working Passport example, refer to the [example](https://github.com/passport/express-4.x-local-example)
that uses [passport-local](https://github.com/jaredhanson/passport-local).
- **Local Strategy**: Refer to the following tutorials for setting up user authentication via LocalStrategy (`passport-local`):
    - Mongo
      - Express v3x - [Tutorial](https://mherman.org/blog/2016/09/25/node-passport-and-postgres/#.V-govpMrJE5) / [working example](https://github.com/mjhea0/passport-local-knex)
      - Express v4x - [Tutorial](https://mherman.org/blog/2015/01/31/local-authentication-with-passport-and-express-4/) / [working example](https://github.com/mjhea0/passport-local-express4)
    - Postgres
      - [Tutorial](https://mherman.org/blog/2015/01/31/local-authentication-with-passport-and-express-4/) / [working example](https://github.com/mjhea0/passport-local-express4)
- **Social Authentication**: Refer to the following tutorials for setting up various social authentication strategies:
    - Express v3x - [Tutorial](https://mherman.org/blog/2013/11/10/social-authentication-with-passport-dot-js/) / [working example](https://github.com/mjhea0/passport-examples)
    - Express v4x - [Tutorial](https://mherman.org/blog/2015/09/26/social-authentication-in-node-dot-js-with-passport) / [working example](https://github.com/mjhea0/passport-social-auth)

## Related Modules

- [Passport](https://github.com/jaredhanson/passport) — Simple, unobtrusive authentication for Node.js.
- [Locomotive](https://github.com/jaredhanson/locomotive) — Powerful MVC web framework
- [OAuthorize](https://github.com/jaredhanson/oauthorize) — OAuth service provider toolkit
- [OAuth2orize](https://github.com/jaredhanson/oauth2orize) — OAuth 2.0 authorization server toolkit
- [connect-ensure-login](https://github.com/jaredhanson/connect-ensure-login)  — middleware to ensure login sessions

The [modules](https://github.com/jaredhanson/passport/wiki/Modules) page on the
[Passport wiki](https://github.com/jaredhanson/passport/wiki) lists other useful modules
that build upon or integrate with Passport.

## License

[The MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2025 Daxton Garrard

Copyright (c) 2011-2021 Jared Hanson <[https://www.jaredhanson.me/](https://www.jaredhanson.me/)>
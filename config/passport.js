import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/User.js';

/* passport  library handles the login flow for GitHub strategy/provider Each
here the GitHub strategy is registered once
the routes in routes/api/userRoutes.js call passport.authenticate('github')
*/

function pickEmail(profile) {
  const emails = profile.emails ?? [];

  /*
    each email has a `verified` flag
    skip any email that is marked as not verified

  */
  const verifiedEmails = emails.filter((email) => email.verified !== false);
  const primaryEmail = verifiedEmails.find((email) => email.primary);

  return (primaryEmail ?? verifiedEmails[0])?.value;
}

async function verify(accessToken, refreshToken, profile, done) {
  try {
    /* profile.id is a numberfrom GitHub but the schema stores it as a
    string, so it needs to be converted for comparison
    */
    const githubId = String(profile.id);

    /* if GitHub account has logged in before, the githubId is
    all that is needed
    */
    let user = await User.findOne({ githubId });

    if (user) {
      return done(null, user);
    }

        /*
        profile.emails can be missing or empty, so it needs to be 
        checked before using it
    */
      const emails = profile.emails ?? [];

    /*
        each email has a `verified` flag
        skip any email that is marked as not verified

    */
    const verifiedEmails = emails.filter((email) => email.verified !== false);
    const primaryEmail = verifiedEmails.find((email) => email.primary);
    const email = (primaryEmail ?? verifiedEmails[0])?.value;

    if (!email) {
      return done(null, false, { message: 'Your GitHub account has no verified email address' });
    }

    /* if nobody has logged in with this GitHub account, and a local
        account already uses the same email, link them by saving the githubId on
        that account
        the user still has a password and they can log in with either 
    */
    user = await User.findOne({ email: email.toLowerCase() });

    if (user) {
      user.githubId = githubId;
      await user.save();
      return done(null, user);
    }

    /* if this a brand new account that has not been used
        the GitHub username and the username from here share a
        unique index
        if the GitHub name is already used by an account, it adds 
        the githubId to make it unique instead of causing a duplicatekey error (11000)
    */
    const usernameTaken = await User.exists({ username: profile.username });
    const username = usernameTaken ? `${profile.username}-${githubId}` : profile.username;

    /* if no password is set then the account can only log in through GitHub
    */
    user = await User.create({ username, email, githubId });

    return done(null, user);
  } catch (err) {
    /* verify callback is not an Express route, so rejected promise will not be caught
    so done(err) is how the error is passed on
    */
    return done(err);
  }
}

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3000/api/users/auth/github/callback',
      scope: ['user:email'],
      allRawEmails: true,
    },
    verify
  )
);
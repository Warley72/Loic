// The signed-in user, as handlers receive it from @CurrentUser(). It never
// carries the password hash.
export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

// Types @CurrentUser() and what the session store reads with each session.
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
    sessionExtra: { user: AuthUser };
  }
}

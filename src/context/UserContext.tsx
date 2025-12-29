import React, { createContext, useContext } from "react";
import type { User } from "../types";
import { USERS } from "../types";
import { useLocalStorage } from "../hooks/useLocalStorage";

interface UserContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  users: User[];
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const CURRENT_USER_KEY = "currentUserId";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [currentUserId, setCurrentUserId] = useLocalStorage<string | null>(
    CURRENT_USER_KEY,
    null
  );

  const currentUser = currentUserId
    ? USERS.find((u) => u.id === currentUserId) || null
    : null;

  const setCurrentUser = (user: User | null) => {
    setCurrentUserId(user?.id || null);
  };

  return (
    <UserContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        users: USERS,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

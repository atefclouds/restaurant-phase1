"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { SignOutButton, useUser } from "@clerk/nextjs";
import styles from "./Header.module.css";

export default function Header() {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const { isLoaded, isSignedIn } = useUser();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <a href="/#home" className={styles.brand} onClick={closeMenu}>
          Olive Table
        </a>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav
          id="main-navigation"
          className={`${styles.navigation} ${
            menuOpen ? styles.navigationOpen : ""
          }`}
          aria-label="Main navigation"
        >
          <a href="/#home" onClick={closeMenu}>Home</a>
          <a href="/#menu" onClick={closeMenu}>Menu</a>
          <a href="/#contact" onClick={closeMenu}>Contact</a>
          <a href="/cart" onClick={closeMenu}>Cart ({count})</a>

          {isLoaded && (
            isSignedIn ? (
              <>
                <a href="/account" onClick={closeMenu}>
                  My account
                </a>

                <SignOutButton redirectUrl="/">
                  <button
                    type="button"
                    className={styles.authButton}
                    onClick={closeMenu}
                  >
                    Sign out
                  </button>
                </SignOutButton>
              </>
            ) : (
              <>
                <a href="/sign-in" onClick={closeMenu}>
                  Sign in
                </a>

                <a
                  href="/sign-up"
                  className={styles.signUpLink}
                  onClick={closeMenu}
                >
                  Create account
                </a>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  );
}


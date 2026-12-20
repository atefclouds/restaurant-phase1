"use client";

import { useState } from "react";
import Link from "next/link";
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
        <Link href="/#home" className={styles.brand} onClick={closeMenu}>
          Olive Table
        </Link>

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
          <Link href="/#home" onClick={closeMenu}>Home</Link>
          <Link href="/#menu" onClick={closeMenu}>Menu</Link>
          <Link href="/#contact" onClick={closeMenu}>Contact</Link>
          <Link href="/cart" onClick={closeMenu}>Cart ({count})</Link>

          {isLoaded && (
            isSignedIn ? (
              <>
                <Link href="/orders" onClick={closeMenu}>
  My Orders
</Link>

<Link href="/account" onClick={closeMenu}>
  My account
</Link>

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
                <Link href="/sign-in" onClick={closeMenu}>
                  Sign in
                </Link>

                <Link
                  href="/sign-up"
                  className={styles.signUpLink}
                  onClick={closeMenu}
                >
                  Create account
                </Link>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  );
}


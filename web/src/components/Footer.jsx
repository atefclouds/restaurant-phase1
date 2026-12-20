import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div>
            <Link href="/#home" className={styles.brand}>
              Olive Table
            </Link>

            <p className={styles.description}>
              Fresh flavors, warm welcomes, and great moments.
            </p>
          </div>

          <div>
            <h2 className={styles.heading}>Contact us</h2>

            <address className={styles.contact}>
              <a href="tel:+201000000000">
                +20 100 000 0000
              </a>

              <a href="mailto:hello@olivetable.example">
                hello@olivetable.example
              </a>
            </address>
          </div>

          <div>
            <h2 className={styles.heading}>Opening hours</h2>

            <p className={styles.hours}>
              Every day
              <br />
              12:00 PM – 12:00 AM
            </p>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            &copy; {new Date().getFullYear()} Olive Table.
            All rights reserved.
          </p>

          <Link href="/#home">Back to top</Link>
        </div>
      </div>
    </footer>
  );
}
import React from "react";
import {Link} from "react-router-dom";
import styles from "../styles/Navbar.module.scss";

const Navbar: React.FC = () => (
  <nav className={styles.navbar}>
    <div className={styles.logo}>
  <Link to="/">
        <span>LevelPot</span>
      </Link>
    </div>
    <div className={styles.menu}>
  <Link to="/">
        <span className={styles.menuItem}>Home</span>
      </Link>
    </div>
  </nav>
);

export default Navbar;

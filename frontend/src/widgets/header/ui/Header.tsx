import { Outlet } from "react-router";

import NavBar from "./NavBar";

import styles from "./Header.module.css";

function Header() {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.brand}>
          <img className={styles.logo} src="/img/qinpatients-logo.png" alt="logo" />
          <div className={styles.text}>
            <div className={styles.version}>version: {__APP_VERSION__}</div>
            <div className={styles.title}>QInPatients</div>
          </div>
        </div>
        <NavBar />
      </header>
      <Outlet />
    </>
  );
}

export default Header;

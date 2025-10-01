import React from "react";
import styles from "../styles/Loader.module.scss";

const Loader: React.FC = () => (
  <div className={styles.loaderWrapper}>
    <div className={styles.spinner} />
    <span>Loading...</span>
  </div>
);

export default Loader;

import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav style={styles.navbar}>
            <ul style={styles.navList}>
                <li><Link to="/" style={styles.link}>Home</Link></li>
                <li><Link to="/housing" style={styles.link}>Housing</Link></li>
                <li><Link to="/HR_housing" style={styles.link}>HR_housing</Link></li>
                <li><Link to="/login" style={styles.link}>Login</Link></li>
                <li><Link to="/register" style={styles.link}>Register</Link></li>
            </ul>
        </nav>
    );
}

const styles = {
    navbar: {
        background: "#333",
        padding: "10px",
        position: "fixed",
        top: 0,
        width: "100%",
        zIndex: 1000
    },
    navList: {
        listStyle: "none",
        display: "flex",
        justifyContent: "center",
        padding: 0,
        margin: 0,
    },
    link: {
        color: "white",
        textDecoration: "none",
        padding: "10px 15px",
        display: "block",
    }
};

export default Navbar;

// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";

// core components
import styles from "assets/jss/material-dashboard-react/components/footerStyle.js";

const useStyles = makeStyles(styles);

export default function Footer(props) {

    const classes = useStyles();

    return (

        <footer className={classes.footer}>
            <div className={classes.container}>
                <span>
                    &copy; {"2024 Smart-Grid Data Management Center"}
                </span>
            </div>
        </footer>
    );
}

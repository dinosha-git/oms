import React from "react";
import { Switch, Route, Redirect } from "react-router-dom";
// creates a beautiful scrollbar
import PerfectScrollbar from "perfect-scrollbar";
import "perfect-scrollbar/css/perfect-scrollbar.css";
// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";
// core components
import Navbar from "../components/Navbars/Navbar.js";
import Footer from "../components/Footer/Footer.js";
import Sidebar from "../components/Sidebar/Sidebar.js";

import routes from "../routes.js";

import styles from "../assets/jss/material-dashboard-react/layouts/adminStyle.js";

import bgImage from "../assets/img/sidebar_bg.jpg";
import logo from "../assets/img/leco_logo.png";

let ps;


const switchRoutes = (
    <Switch>
        {routes.map((prop, key) => {
            if (prop.layout === "/") {

                return (
                    <Route
                        path={prop.path}
                        component={prop.component}
                        key={key}
                    />
                );
            }
            return null;
        })}

        <Redirect from="/" to="/dashboard" />

    </Switch>
);

const useStyles = makeStyles(styles);


export default function Admin({ ...rest }) {

    // styles
    const classes = useStyles();

    // ref to help us initialize PerfectScrollbar on windows devices
    const mainPanel = React.createRef();

    // states and functions
    const [image, setImage] = React.useState(bgImage);
    const [color, setColor] = React.useState("green");
    const [mobileOpen, setMobileOpen] = React.useState(false);
 
    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const getRoute = () => {
        return window.location.pathname !== "/outage-maps";
    };

    const resizeFunction = () => {
        if (window.innerWidth >= 960) {
            setMobileOpen(false);
        }
    };


    React.useEffect(() => {

        if (navigator.platform.indexOf("Win") > -1) {

            ps = new PerfectScrollbar(mainPanel.current, {
                suppressScrollX: true,
                suppressScrollY: false
            });
            document.body.style.overflow = "hidden";
        }

        window.addEventListener("resize", resizeFunction);

        return function cleanup() {

          if (navigator.platform.indexOf("Win") > -1) {
            ps.destroy();
          }
          window.removeEventListener("resize", resizeFunction);
        };

    }, [mainPanel]);



    return (

        <div className={classes.wrapper}>
            <Sidebar
                routes={routes}
                logoText={"NMD Outage Notification Portal"}
                logo={logo}
                image={image}
                handleDrawerToggle={handleDrawerToggle}
                open={mobileOpen}
                color={color}
                {...rest}
              />

            <div className={classes.mainPanel} ref={mainPanel}>

                <Navbar
                    routes={routes}
                    handleDrawerToggle={handleDrawerToggle}
                    {...rest}
                />

                {getRoute() ? (

                    <div className={classes.content}>
                        <div className={classes.container}>{switchRoutes}</div>
                    </div>

                ) : (
                        <div className={classes.map}>{switchRoutes}</div>
                )}

                {getRoute() ? <Footer /> : null}

            </div>
        </div>
    );
}

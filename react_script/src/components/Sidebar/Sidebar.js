import classNames from "classnames";
import { NavLink } from "react-router-dom";

// @material-ui/core components
import Drawer from "@material-ui/core/Drawer";
import Hidden from "@material-ui/core/Hidden";
import Icon from "@material-ui/core/Icon";
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemText from "@material-ui/core/ListItemText";
import { makeStyles } from "@material-ui/core/styles";
import { Box, Typography } from "@mui/material";

import styles from "assets/jss/material-dashboard-react/components/sidebarStyle.js";
import { whiteColor } from "../../assets/jss/material-dashboard-react";

const useStyles = makeStyles(styles);

export default function Sidebar(props) {


    const classes = useStyles();


    // verifies if routeName is the one active (in browser input)
    function activeRoute(routeName) {
        return window.location.href.indexOf(routeName) > -1 ? true : false;
    }

    const { color, logo, image, logoText, routes } = props;


    var links = (

        <List className={classes.list}>

            {routes.map((prop, key) => {

                var activePro = " ";
                var listItemClasses;


                listItemClasses = classNames({
                    [" " + classes[color]]: activeRoute(prop.path)
                });


                const whiteFontClasses = classNames({

                    [" " + classes.whiteFont]: activeRoute(prop.path)
                });

                return (

                    <NavLink
                        to={ prop.path}
                        className={activePro + classes.item}
                        activeClassName="active"
                        key={key}
                    >

                        <ListItem button className={classes.itemLink + listItemClasses}>
                            {typeof prop.icon === "string" ? (

                                <Icon
                                    className={classNames(classes.itemIcon, whiteFontClasses)}
                                >
                                    {prop.icon}
                                </Icon>

                            ) : (
                                    <prop.icon
                                        className={classNames(classes.itemIcon, whiteFontClasses)}
                                    />
                            )}

                            <ListItemText
                                primary={prop.name}       
                                disableTypography={true}
                            />
                        </ListItem>
                    </NavLink>
                );
            })}
        </List>

    );


    var brand = (

        <div className={classes.logo}>

            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                ml="20px"
            >
                <div className={classes.logoImage}>
                    <img src={logo} alt="logo" className={classes.img} />
                </div>

                <Typography color={whiteColor}>
                    {logoText}
                </Typography>      
                
            </Box> 
        </div>
    );



    return (

        <div>
            <Hidden mdUp implementation="css">

                <Drawer
                    variant="temporary"
                    anchor={props.rtlActive ? "left" : "right"}
                    open={props.open}
                    onClose={props.handleDrawerToggle}
                    classes={{
                        paper: classNames(classes.drawerPaper, {
                            [classes.drawerPaperRTL]: props.rtlActive
                        })
                    }}
                    ModalProps={{
                        keepMounted: true // Better open performance on mobile.
                    }}
                >
                    {brand}

                    <div className={classes.sidebarWrapper}>
                        {links}
                    </div>

                    <div
                        className={classes.background}
                        style={{ backgroundImage: "url(" + image + ")" }}
                    />
                </Drawer>

            </Hidden>

            <Hidden smDown implementation="css">

                <Drawer
                    anchor={props.rtlActive ? "right" : "left"}
                    variant="permanent"
                    open
                    classes={{
                        paper: classNames(classes.drawerPaper)
                    }}
                >
                    {brand}

                    <div className={classes.sidebarWrapper}>
                        {links}
                    </div>

                    <div
                        className={classes.background}
                        style={{ backgroundImage: "url(" + image + ")" }}
                    />
                </Drawer>

            </Hidden>

        </div>
    );
}










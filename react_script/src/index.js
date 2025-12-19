import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserHistory } from "history";
import { Router, Route, Switch, Redirect } from "react-router-dom";

// core components
import Admin from "./layouts/Admin.js";

import "./assets/css/material-dashboard-react.css?v=1.9.0";
const hist = createBrowserHistory();


const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(

    <Router history={hist}>
        <Switch>
            <Route path="/" component={Admin} />
            <Redirect from="/" to="/dashboard" />
        </Switch>
    </Router>

);
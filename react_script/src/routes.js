// @material-ui/icons
import InventoryIcon from '@mui/icons-material/Inventory';
import Dashboard from "@material-ui/icons/Dashboard";
import ErrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import LocationOn from "@material-ui/icons/LocationOn";
import TableChartIcon from '@mui/icons-material/TableChart';
import DynamicFormIcon from '@mui/icons-material/DynamicForm';

// core components/views for Admin layout
import DashboardPage from "./views/Dashboard/Dashboard.js";
import NMDOutage from "./views/NMDOutage/NMDOutage.js";
import Inventory from "./views/Inventory/Inventory.js";
import StateEstimation from "./views/StateEstimation/StateEstimation.js";
import NMDLog from "./views/NMDLog/NMDLog.js";
import OutageMap from "./views/OutageMap/OutageMap.js";

const dashboardRoutes = [
    {
        path: "/dashboard",
        name: "Dashboard",
        icon: Dashboard,
        component: DashboardPage,
        layout: "/"
    },
    {
        path: "/state-estimation",
        name: "State Estimation",
        icon: DynamicFormIcon,
        component: StateEstimation,
        layout: "/"
    },
    {
        path: "/nmd-outage",
        name: "Current NMD Outages",
        icon: ErrorredIcon,
        component: NMDOutage,
        layout: "/"
    },
    {
        path: "/outage-map",
        name: "Outage Map",
        icon: LocationOn,
        component: OutageMap,
        layout: "/"
    },
    {
        path: "/nmd-log",
        name: "NMD Logs",
        icon: TableChartIcon,
        component: NMDLog,
        layout: "/"
    },
    
    {
        path: "/inventory",
        name: "Inventory",
        icon: InventoryIcon,
        component: Inventory,
        layout: "/"
    }
];

export default dashboardRoutes;

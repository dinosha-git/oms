import React, { useState, useEffect } from "react";

import axios from "axios";
import CountUp from "react-countup";

import { Bar } from "@nivo/bar";
import { drawerWidth } from "assets/jss/material-dashboard-react.js";

import { Box } from "@mui/material";
// @material-ui/core
import { makeStyles } from "@material-ui/core/styles";


// @material-ui/icons
import ElectricMeterIcon from '@mui/icons-material/ElectricMeter';
import PowerOffIcon from '@mui/icons-material/PowerOff';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

// @mui-material
import Backdrop from '@mui/material/Backdrop';
import LinearProgress from '@mui/material/LinearProgress';
import Snackbar from '@mui/material/Snackbar';

// core components
import GridItem from "components/Grid/GridItem.js";
import GridContainer from "components/Grid/GridContainer.js";
import Table from "components/Table/Table.js";
import Card from "components/Card/Card.js";
import CardHeader from "components/Card/CardHeader.js";
import CardIcon from "components/Card/CardIcon.js";
import CardBody from "components/Card/CardBody.js";

import styles from "assets/jss/material-dashboard-react/views/dashboardStyle.js";

const useStyles = makeStyles(styles);

export default function Dashboard() {

    const [loadingIconopen, setLoadingIconOpen] = React.useState(true);

    //...........................................Snackbar for notifications..........................................//
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");


    const [affectedConsumers, setAffectedConsumers] = useState(0);
    const [installedNmdCount, setInstalledNmdCount] = useState(0);
    const [interruptedTransformers, setInterruptedTransformers] = useState(0);
    const [nmdoutageFlags, setNmdOutageFlags] = useState(0);

    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        getDashboardData();
    }, []);

    const classes = useStyles();

    /*
     * ["KOTTE", "PITA-KOTTE", "AZ2145", "000021900025", "2024-07-16 12.31 pm", "SUPPLY FAILURE TO AREA"],
              */                     

    let keys = ["noOfEvents"];
    const commonProperties = {
        width: window.innerWidth - drawerWidth,
        height: 300,
        margin: { top: 30, right: 60, bottom: 60, left: 60 },
        data: chartData,
        indexBy: 'date',
        keys,
        padding: 0.3,
        labelTextColor: "inherit:darker(1.6)",
        fontSize : "16px",
        labelSkipWidth: 16,
        labelSkipHeight: 16
    };


    const getDashboardData = async () => {
        axios.get(`${process.env.REACT_APP_API_URL}/api/outageservice/ui-handler/dashboard`)
            .then((res) => {
                setLoadingIconOpen(false);
                setAffectedConsumers(res.data["affectedConsumers"]);
                setInstalledNmdCount(res.data["nmdCount"]);
                setInterruptedTransformers(res.data["interruptedTfCount"]);
                setNmdOutageFlags(res.data["interruptedNmdCount"]);
                setChartData(res.data["dailyOutageCount"]);
            })
            .catch(function (error) {
                setLoadingIconOpen(false);
                setSnackbarOpen(true);;
                setSnackbarMessage("Connection Error");
                setTimeout(function () {
                    setSnackbarOpen(false);
                }, 3000);
            });
    };
            


    return (

        <div>

            {/*Loading icon*/}
            <Backdrop
                sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
                open={loadingIconopen}
            >
                <Box sx={{ width: '10%' }}>
                    <LinearProgress color="success" />
                </Box>
            </Backdrop>

            {/*Snackbar to notify login errors*/}
            <Snackbar
                anchorOrigin={
                    {
                        open: false,
                        vertical: 'top',
                        horizontal: 'right'
                    }}
                open={snackbarOpen}
                message={snackbarMessage}
            />

            <GridContainer>
                <GridItem xs={12} sm={6} md={3}>
                    <Card>
                        <CardHeader color="success" stats icon>
                            <CardIcon color="success">
                                <ElectricMeterIcon sx={{ "&:hover": { color: "red" } }} />
                            </CardIcon>
                            <p className={classes.cardCategory}>
                                Installed NMD Devices
                            </p>
                            <h3 className={classes.cardTitle}>
                                <a>
                                    <CountUp duration={0.5}  end={installedNmdCount} />
                                    
                                </a>
                            </h3>

                        </CardHeader>

                    </Card>
                </GridItem>

                <GridItem xs={12} sm={6} md={3}>
                    <Card>
                        <CardHeader color="warning" stats icon>
                            <CardIcon color="warning">
                                <PowerOffIcon sx={{ "&:hover": { color: "red" } }} />
                            </CardIcon>
                            <p className={classes.cardCategory}>
                                NMD Outage Flags
                            </p>
                            <h3 className={classes.cardTitle}>
                                <a>
                                    <CountUp duration={0.5} end={nmdoutageFlags} /> 
                                </a>
                            </h3>
                        </CardHeader>

                    </Card>
                </GridItem>

                <GridItem xs={12} sm={6} md={3}>
                    <Card>
                        <CardHeader color="danger" stats icon>
                            <CardIcon color="danger">
                                <ErrorOutlineIcon sx={{ "&:hover": { color: "red" } }} />
                            </CardIcon>
                            <p className={classes.cardCategory}>
                                Offline Substations
                            </p>
                            <h3 className={classes.cardTitle}>
                                <a>
                                    <CountUp duration={0.5} end={interruptedTransformers} /> 
                                </a>
                            </h3>
                        </CardHeader>
                    </Card>

                </GridItem>

                <GridItem xs={12} sm={6} md={3}>
                    <Card>
                        <CardHeader color="info" stats icon>

                            <CardIcon color="info">
                                <PeopleOutlineIcon sx={{ "&:hover": { color: "red" } }} />
                            </CardIcon>

                            <p className={classes.cardCategory}>
                                Affected Consumers
                            </p>

                            <h3 className={classes.cardTitle}>
                                <a>
                                    <CountUp duration={0.5} end={affectedConsumers} /> 
                                </a>
                            </h3>

                        </CardHeader>

                    </Card>
                </GridItem>

            </GridContainer>

            <GridContainer>
                <GridItem 
                    xs={12} sm={12} md={12}>
                    <Card>

                        <CardHeader color="danger">
                            <h4 className={classes.cardTitleWhite}>
                                NMD Interruption Event Counts
                            </h4>
                        </CardHeader>

                        <CardBody>

                            <Bar {...commonProperties}
                                colors={{ scheme: "category10" }}
                                axisTop={null}
                                axisRight={null}
                                
                                axisBottom={{
                                    tickSize: 5,
                                    tickPadding: 5,
                                    tickRotation: 0,
                                    legend: 'Date',
                                    legendPosition: 'middle',
                                    legendOffset: 40,
                                    truncateTickAt: 0
                                }}
                                axisLeft={{
                                    tickSize: 5,
                                    tickPadding: 5,
                                    tickRotation: 0,
                                    legend: 'No. of NMD Interruption Events',
                                    legendPosition: 'middle',
                                    legendOffset: -50,
                                    truncateTickAt: 0
                                }}
                                labelTextColor={{
                                    from: 'color',
                                    modifiers: [
                                        [
                                            'darker',
                                            2
                                        ]
                                    ]
                                }}
                                borderRadius={3}
                                borderWidth={2}
                                borderColor={{
                                    from: 'color',
                                    modifiers: [
                                        [
                                            'darker',
                                            '1.4'
                                        ]
                                    ]
                                }}
                            />

                        </CardBody>
                    </Card>

                    

                </GridItem>
            </GridContainer>

            <GridContainer>
                <GridItem xs={12} sm={12} md={12}>
                    <Card>

                        <CardHeader color="success">
                            <h4 className={classes.cardTitleWhite}>
                                Linked Consumer Service Breakdowns
                            </h4>
                        </CardHeader>

                        <CardBody>

                            <Table
                                tableHead={["Branch", "CSC", "Transformer Code", "Related NMDs", "Lodged Time", "Complaint"]}
                                tableData={[]}
                            />

                        </CardBody>
                    </Card>
                </GridItem>
            </GridContainer>

        </div>
    );
}

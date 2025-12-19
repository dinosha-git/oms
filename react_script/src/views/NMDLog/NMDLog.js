import { useState } from 'react';
import React from "react";

// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";
import { Box, Button } from "@mui/material";

// @mui-datagrid
import { DataGrid } from '@mui/x-data-grid';

// core components
import GridItem from "components/Grid/GridItem.js";
import GridContainer from "components/Grid/GridContainer.js";
import Card from "components/Card/Card.js";
import CardBody from "components/Card/CardBody.js";

// @mui-material
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';

// Datetime
import dayjs from 'dayjs';
import { DateTimePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';


// API calling
import axios from "axios";


// @mui-icons
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SearchIcon from '@mui/icons-material/Search';


//csv export
import { CSVLink } from "react-csv";

const styles = {

    cardCategoryWhite: {
        "&,& a,& a:hover,& a:focus": {
            color: "rgba(255,255,255,.62)",
            margin: "0",
            fontSize: "14px",
            marginTop: "0",
            marginBottom: "0"
        },

        "& a,& a:hover,& a:focus": {
            color: "#FFFFFF"
        }
    },

    cardTitleWhite: {
        color: "#FFFFFF",
        marginTop: "0px",
        minHeight: "auto",
        fontWeight: "300",
        fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
        marginBottom: "3px",
        textDecoration: "none",

        "& small": {
            color: "#777",
            fontSize: "65%",
            fontWeight: "400",
            lineHeight: "1"
        }
    }
};

const useStyles = makeStyles(styles);



export default function NMDEventList() {

    const classes = useStyles();

    const [loading, setLoading] = React.useState(false);

    //...........................................Snackbar for notifications..........................................//
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    

    //Convert time to UNIX and display default time for start and end
    const today = dayjs().add(30, 'minutes');
    const todayStartOfTheDay = dayjs().startOf('day');

    const [startTime, setStartTime] = React.useState(dayjs(todayStartOfTheDay));
    const [endTime, setEndTime] = React.useState(dayjs(today));
   

    //Data for the API
    const [branch, setBranch] = React.useState([]);
    const [transformerCode, setTransformerCode] = React.useState("");
    const [nmdEvent, setNmdEvent] = React.useState("");

    const [rowCount, setRowCount] = React.useState(0);
    const [tableData ,setTableData] = React.useState([])


    const [paginationModel, setPaginationModel] = React.useState({
        page: 0,
        pageSize: 100,
    });


    const [isExportButtonEnabled, setExportButtonEnabled] = useState(false);


    //Table columns
    const columns = React.useMemo(
        () => [
            {
                field: "branch",
                flex: 1,
                headerName: "Branch",
                headerAlign: "left"
            },
            {
                field: "csc",
                flex: 1,
                headerName: "CSC",
                headerAlign: "left"
            },
            {
                field: "transformerCode",
                flex: 1,
                headerName: "Substation ID",
                headerAlign: "left"
            },
            {
                field: "serial",
                headerName: "NMD Serial",
                flex: 1,
                headerAlign: "left"
            },
            {
                field: "event",
                headerName: "Event Type",
                flex: 1,
                headerAlign: "left"
            },
            {
                field: "timeStamp",
                headerName: "Logged Time",
                flex: 1,
                headerAlign: "left"
            }
        ], []
    );


    //Fetch events
    const getEventData = async () => {
        setLoading(true);
        axios.get(`${process.env.REACT_APP_API_URL}/api/outageservice/ui-handler/nmd-logs?eventType=` + nmdEvent + `&branch=` + branch + `&transformerCode=` + transformerCode + `&startTimeStamp=` + startTime + `&endTimeStamp=` + endTime + `&offSet=` + paginationModel.page + `&limit=` + paginationModel.pageSize)
            .then((res) => {
                setExportButtonEnabled(true);
                setLoading(false);
                setRowCount(res.data["totalElements"]);
                setTableData(res.data["content"]);
            })
            .catch(function (error) {
                setExportButtonEnabled(false);
                setRowCount(0);
                setTableData([]);
                setLoading(false);
                setSnackbarOpen(true);;
                setSnackbarMessage("Connection Error");
                setTimeout(function () {
                    setSnackbarOpen(false);
                }, 3000);
            });
    };


    //Data for selections
    const branchNames = [
        { value: 'KOTTE', label: 'KOTTE' },
        { value: 'KELANIYA', label: 'KELANIYA' },
        { value: 'MORATUWA', label: 'MORATUWA' },
        { value: 'GALLE', label: 'GALLE' },
        { value: 'KALUTARA', label: 'KALUTARA' },
        { value: 'NEGOMBO', label: 'NEGOMBO' },
        { value: 'NUGEGODA', label: 'NUGEGODA' }
    ];

    //Event types
    const eventTypes = [
        { value: 'P_A_LOST', label: 'P_A_LOST' },
        { value: 'P_B_LOST', label: 'P_B_LOST' },
        { value: 'P_C_LOST', label: 'P_C_LOST' },
        { value: 'P_A_RESTORED', label: 'P_A_RESTORED' },
        { value: 'P_B_RESTORED', label: 'P_B_RESTORED' },
        { value: 'P_C_RESTORED', label: 'P_C_RESTORED' }
    ];

    //Headers for csv file
    const csvHeaders = [
        { label: "Branch", key: "branch" },
        { label: "CSC", key: "csc" },
        { label: "NMD_Serial", key: "serial" },
        { label: "Substation_ID", key: "transformerCode" },
        { label: "Event_Type", key: "event" },
        { label: "Logged_Time", key: "timeStamp" }
    ];



    return (

        <Box>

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

            <Box display="flex"
                marginBottom = "40px">

                <Box
                    display="flex"
                    padding="10px"
                    sx={{
                    maxWidth: 220,
                    minWidth: 220 
                }}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateTimePicker
                            defaultValue={todayStartOfTheDay}
                            label="Start Date"
                            required
                            slotProps={{ textField: { size: 'small' } }}
                            onChange={(newValue) => setStartTime(dayjs(newValue))}

                        />
                    </LocalizationProvider>
                </Box>

                <Box display="flex"
                    padding="10px"
                    sx={{
                        maxWidth: 220,
                        minWidth: 220
                    }}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DateTimePicker
                            defaultValue={today}
                            label="End Date"
                            slotProps={{ textField: { size: 'small' } }}
                            onChange={(newValue) => setEndTime(dayjs(newValue))}

                        />
                    </LocalizationProvider>
                </Box>

                <Box
                    sx={{
                        maxWidth: 180,
                        minWidth: 180,
                        maxHeight: theme => theme.spacing(8),
                        overflowY: 'auto'
                    }}
                    padding="10px">

                    <Autocomplete
                        multiple
                        id="tags-outlined"
                        disablePortal
                        size="small"
                        options={branchNames}
                        filterSelectedOptions
                        renderInput={(params) =>
                            <TextField
                                label="Branch"
                                {...params}

                            />
                        }
                        onChange={(event, newValue) => { 
                            let branchArray = [];
                            for (var i = 0; i < newValue.length; i++) {
                                var selectedValue = newValue[i]["value"];
                                branchArray.push(selectedValue);
                            }
                            setBranch(branchArray);
                        }}  
                    />
                </Box>

                <Box
                    sx={{
                        maxWidth: 180,
                        minWidth: 180,
                        maxHeight: theme => theme.spacing(8),
                        overflowY: 'auto'
                    }}
                    padding="10px">

                    <Autocomplete
                        multiple
                        id="tags-outlined"
                        disablePortal
                        size="small"
                        options={eventTypes}
                        filterSelectedOptions
                        renderInput={(params) =>
                            <TextField
                                label="NMD Event"
                                {...params}
                            />
                        }
                        onChange={(event, newValue) => {
                            let eventArray = [];
                            for (var i = 0; i < newValue.length; i++) {
                                var selectedValue = newValue[i]["value"];
                                eventArray.push(selectedValue);
                            }
                            setNmdEvent(eventArray);
                        }}  
                    />

                </Box>

                <Box
                    padding="10px">
                    <TextField
                        size="small"
                        label="Substation ID"
                        sx={{ width: 130 }} padding="10px"
                        onChange={(e) => {
                            setTransformerCode(e.target.value.trim());
                        }}
                    />
                </Box>

            </Box>


            <Box display="flex"
                gap="40px"
                marginBottom="20px">

                <Box>
                    <CSVLink data={tableData} headers={csvHeaders} filename={"NMD_LOG_" + today.format('YYYY_MM_DD') + ".csv"}>
                        <Button
                            variant="contained"
                            sx={{ borderRadius: '10px' }}
                            disabled={!isExportButtonEnabled}
                        >
                            <FileDownloadIcon /> Export
                        </Button>
                    </CSVLink>
                </Box>
                <Box>
                    <Button color="success" variant="contained" sx={{ borderRadius: '10px' }} onClick={getEventData}>
                        <SearchIcon/>Search
                    </Button>
                </Box>
            </Box>

            <GridContainer>
                <GridItem xs={12} sm={12} md={12}>
                    <Card>
                        <CardBody>
                            <DataGrid
                                sx={{
                                    borderRadius: '16px'
                                }}
                                density="compact"
                                autoHeight
                                checkboxSelection={false}
                                loading={loading}
                                rows={tableData}
                                columns={columns}
                                style={{ fontSize: '14px' }}
                                rowCount={rowCount}
                                pageSizeOptions={[100]}
                                pagination
                                paginationModel={paginationModel}
                                paginationMode="server"
                                onPaginationModelChange={(model, details) => {
                                    setPaginationModel(model);
                                    getEventData();
                                }
                                }
                            />
                        </CardBody>
                    </Card>
                </GridItem>
            </GridContainer>
        </Box>
    );
}

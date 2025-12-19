import React, { useState, useRef } from "react";
import SockJsClient from 'react-stomp';

// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from "@material-ui/core/Typography";
import TextField from "@material-ui/core/TextField";


// @material-ui/icons
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

import { DataGrid, gridClasses } from '@mui/x-data-grid';

//Notification sound
import NotificationSound from "assets/sound/alarm.mp3";

const useStyles = makeStyles(theme => ({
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
}));




export default function TableList() {

    const [tableData, setTableData] = useState([]);
    const [isInitial, setIsInitial] = useState(true);
    const [selectedBranch, setSelectedBranch] = useState("LECO");
    const [anchorEl, setAnchorEl] = React.useState(null);

    const [loadingStatus, SetLoadingStatus] = useState(true);

    const classes = useStyles();

    //Audio notification
    const audio = new Audio(NotificationSound);

    //...........................................Snackbar for notifications..........................................//
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");

    /*................................................Websocket configurations..................................................*/
    const [topics, setTopics] = useState([]);
    const clientRef = useRef();

    //Send feedback to server
    const sendMessage = (msg) => {
        try {
            clientRef.current.sendMessage('/estimation', msg, {});
        } catch (ex) {
            console.log(ex);
        }
        
    }

    const SOCKET_URL = `${process.env.REACT_APP_API_URL}/ws`;
    const onConnected = () => {
        setTimeout(() => {
            setTopics(['/state-estimation']);
            sendMessage("wsConnection");
        }, 500);
    }

    const onDisonnected = () => {
        setTableData([]);
        SetLoadingStatus(true);
        setSnackbarOpen(true);
        setSnackbarMessage("No Server Connection!");
        setTimeout(function () {
            setSnackbarOpen(false);
        }, 2000);
    }

    //When message recieved from the server
    const onMessageReceived = (msg) => {
        try {
            SetLoadingStatus(false);
            if (JSON.stringify(msg) !== JSON.stringify(tableData) && !isInitial) {

                setSnackbarOpen(true);
                setSnackbarMessage("NMD events recieved");
                setTimeout(function () {
                    setSnackbarOpen(false);
                }, 2000);
                try {
                    audio.play();
                } catch (ex) {
                    setSnackbarOpen(true);;
                    setSnackbarMessage("Please allow audio auto play in browser settings");
                    setTimeout(function () {
                        setSnackbarOpen(false);
                    }, 4000);
                }
            }

            let filteredData = [];
            if (selectedBranch !== 'LECO') {
                for (var i in msg) {
                    if (msg[i]["branch"] === selectedBranch) {
                        filteredData.push(msg[i])
                    }
                }
                setTableData(filteredData);

            } else {
                setTableData(msg);
            }
            setIsInitial(false);
        } catch (ex) {
            console.log(ex);
        }
    }


    //Branch Selections
    const open = Boolean(anchorEl);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = (event) => {
        if (event.target.innerText !== "") {
            setSelectedBranch(event.target.innerText);
            sendMessage("wsConnection");
        }
        setAnchorEl(null);
    };

    //Columns of the datatable
    const columns = [
        {
            field: 'branch',
            headerName: 'Branch',
            headerAlign: 'center',
            flex: 0.6,
            renderCell: (params) => (
                <Tooltip title={params.row.branch}>
                    <Box>
                        <Typography>{params.row.branch}</Typography>
                    </Box>
                </Tooltip>
            )
        },
        {
            field: 'csc',
            headerName: 'CSC',
            headerAlign: 'center',
            flex: 0.8,
            renderCell: (params) => (
                <Tooltip title={params.row.csc}>
                    <Box>
                        <Typography>{params.row.csc}</Typography>
                    </Box>

                </Tooltip>
            )
        },
        {
            field: 'transformerCode',
            headerName: 'Substation IDs',
            headerAlign: 'center',
            flex: 1,
            renderCell: (params) => (
                <Tooltip title={params.row.transformerCode}>
                    <Box>
                        <TextField
                            value={params.row.transformerCode}
                            InputProps={{ disableUnderline: true }}
                            multiline
                        />
                    </Box>
                </Tooltip>
            )
        },
        {
            field: 'sectionId',
            headerName: 'Section ID',
            headerAlign: 'center',
            flex: 1.3,
            renderCell: (params) => (
                <Tooltip title={params.row.sectionId}>
                    <Box>
                        <Typography component="pre">
                            {params.row.sectionId}
                        </Typography>
                        <Typography component="pre">
                            {params.row.sectionStatusLoggedTime}
                        </Typography>
                    </Box>
                </Tooltip>
            ),
            cellClassName: (params) => {
                if (params.row.sectionStatus === 0) {
                    return 'sectionStatus';
                }
            }
        },
        {
            field: 'feederId',
            headerName: 'Feeder ID',
            headerAlign: 'center',
            flex: 0.9,
            renderCell: (params) => (
                <Tooltip title={params.row.feederId}>
                    <Box>
                        <Typography component="pre">
                            {params.row.feederId}
                        </Typography>
                        <Typography component="pre">
                            {params.row.feederStatusLoggedTime}
                        </Typography>
                    </Box>
                </Tooltip>
            ),
            cellClassName: (params) => {
                if (params.row.feederStatus === 0) {
                    return 'feederStatus';
                }
            }
        },
        {
            field: 'pssId',
            headerName: 'PSS ID',
            headerAlign: 'center',
            flex: 0.8,
            renderCell: (params) => (
                <Tooltip title={params.row.pssId}>
                    <Box>
                        <Typography component="pre">
                            {params.row.pssId}
                        </Typography>
                        <Typography component="pre">
                            {params.row.pssStatusLoggedTime}
                        </Typography>
                    </Box>
                </Tooltip>
            ),
            cellClassName: (params) => {
                if (params.row.pssStatus === 0) {
                    return 'pssStatus';
                }
            }
        },
        {
            field: 'sectionStatus',
            type: 'number'
        },
        {
            field: 'feederStatus',
            type: 'number'
        },
        {
            field: 'pssStatus',
            type: 'number'
        },
        {
            field: 'sectionStatusLoggedTime'
        },
        {
            field: 'feederStatusLoggedTime'
        },
        {
            field: 'pssStatusLoggedTime'
        }
    ];

    //Hide transformer status column
    const columnVisibilityModel = React.useMemo(() => {
        return {
            sectionStatus: false,
            feederStatus: false,
            pssStatus: false,
            sectionStatusLoggedTime: false,
            feederStatusLoggedTime: false,
            pssStatusLoggedTime: false
        };
    }, []);



    return (

        <div>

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

            <SockJsClient
                url={SOCKET_URL}
                topics={topics}
                onConnect={onConnected}
                onConnectFailure={onDisonnected}
                onDisconnect={onDisonnected}
                onMessage={msg => onMessageReceived(msg)}
                debug={false}
                autoReconnect={true}
                ref={(client) => { clientRef.current = client }}
            />

            <Button
                id="demo-positioned-button"
                aria-controls={open ? 'demo-positioned-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                onClick={handleClick}
                sx={{ padding : "10px" }}
            >
                {selectedBranch} <ArrowDropDownIcon />
            </Button>

            <Menu
                id="demo-positioned-menu"
                aria-labelledby="demo-positioned-button"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                <MenuItem onClick={handleClose}>LECO</MenuItem>
                <MenuItem onClick={handleClose}>KOTTE</MenuItem>
                <MenuItem onClick={handleClose}>KELANIYA</MenuItem>
                <MenuItem onClick={handleClose}>MORATUWA</MenuItem>
                <MenuItem onClick={handleClose}>GALLE</MenuItem>
                <MenuItem onClick={handleClose}>KALUTARA</MenuItem>
                <MenuItem onClick={handleClose}>NEGOMBO</MenuItem>
                <MenuItem onClick={handleClose}>NUGEGODA</MenuItem>
            </Menu>

            <Box>
                <div style={{ display: 'flex', flexDirection: 'column' }}>

                    <DataGrid
                        rows={tableData}
                        columns={columns}
                        density="compact"
                        showCellVerticalBorder
                        showColumnVerticalBorder
                        disableRowSelectionOnClick
                        unstable_rowSpanning={true}
                        loading={loadingStatus}
                        columnVisibilityModel={columnVisibilityModel}
                        autoHeight
                        pageSizeOptions={[100]}
                        getRowHeight={({ params }) => {
                            return 90;
                        }}
                        initialState={{
                            ...{ tableData }.initialState,
                            sorting: {
                                ...{ tableData }.initialState?.sorting,
                                sortModel: [
                                    {
                                        field: 'pssId',
                                        sort: 'asc',
                                    },
                                    {
                                        field: 'feederId',
                                        sort: 'asc',
                                    }
                                ],
                            },
                        }}
                        sx={{
                            borderRadius: '16px',
                            "& .MuiDataGrid-cell": {
                                textAlign: 'center',
                                borderRadius: "16px",
                                border: '3px solid white',
                                backgroundColor: "#649a84",
                                display: "flex",
                                alignItems: 'center',
                                flexDirection: "column",
                                justifyContent: "center",
                                whiteSpace: 'normal',
                                wordWrap: 'break-word',
                                lineHeight: 'unset !important'
                            },
                            '& .MuiDataGrid-row:hover': {
                                "& .MuiDataGrid-cell": {
                                    backgroundColor: '#2571c6',
                                    rowHeight:"100px"
                                }
                            },
                            '& .bold': {
                                fontWeight: 'bold',
                            },
                            [`& .sectionStatus`]: {
                                backgroundColor: '#FF0000',
                                color: 'white'
                            },
                            [`& .feederStatus`]: {
                                backgroundColor: '#FF0000',
                                color: 'white'
                            },
                            [`& .pssStatus`]: {
                                backgroundColor: '#FF0000',
                                color: 'white'
                            },
                            [`.${gridClasses.cell}.sectionStatus`]: {
                                "& .MuiDataGrid-cell": {
                                    backgroundColor: '#FF0000',
                                    color: "white",
                                }
                            },
                            [`.${gridClasses.cell}.feederStatus`]: {
                                "& .MuiDataGrid-cell": {
                                    backgroundColor: '#FF0000',
                                    color: "white",
                                }
                            },
                            [`.${gridClasses.cell}.pssStatus`]: {
                                "& .MuiDataGrid-cell": {
                                    backgroundColor: '#FF0000',
                                    color: "white",
                                }
                            }

                        }}
                    />
                </div>
            </Box>

        </div>
    );
}

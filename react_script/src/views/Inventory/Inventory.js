import React from "react";
import { useState } from 'react';

// @material-ui/core components
import { makeStyles } from "@material-ui/core/styles";
import { Box, Button } from "@mui/material";

// @mui-datagrid
import { DataGrid, GridCellModes } from "@mui/x-data-grid";

// @mui-material
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import Alert from '@mui/material/Alert';

// core components
import GridItem from "components/Grid/GridItem.js";
import GridContainer from "components/Grid/GridContainer.js";
import Card from "components/Card/Card.js";
import CardBody from "components/Card/CardBody.js";

// @mui-icons
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SearchIcon from '@mui/icons-material/Search';

//csv export
import { CSVLink } from "react-csv";

// API calling
import axios from "axios";

// Datetime
import dayjs from 'dayjs';

const styles = {

    cardCategoryWhite: {

        "&,& a,& a:hover,& a:focus": {
            color: "rgba(255,255,255,.62)",
            margin: "0",
            fontSize: "13px",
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


//Toolbar to edit a row
function EditToolbar(props) {
    const { selectedCellParams, cellMode, cellModesModel, setCellModesModel } = props;

    //Save
    const handleSaveOrEdit = () => {
        if (!selectedCellParams) {
            return;
        }
        const { id, field } = selectedCellParams;
        if (cellMode === 'edit') {
            setCellModesModel({
                ...cellModesModel,
                [id]: { ...cellModesModel[id], [field]: { mode: GridCellModes.VIew } },
            });
        
        } else {
            setCellModesModel({
                ...cellModesModel,
                [id]: { ...cellModesModel[id], [field]: { mode: GridCellModes.Edit } },
            });
        }
    };

    //Cancel
    const handleCancel = () => {
        if (!selectedCellParams) {
            return;
        }
        const { id, field } = selectedCellParams;
        setCellModesModel({
            ...cellModesModel,
            [id]: {
                ...cellModesModel[id],
                [field]: { mode: GridCellModes.View, ignoreModifications: true },
            },
        });
    };

    const handleMouseDown = (event) => {
        // Keep the focus in the cell
        event.preventDefault();
    };

    return (
        <Box
            sx={{
                borderBottom: 1,
                borderColor: 'divider',
                p: 1,
            }}
        >
            <Button
                onClick={handleSaveOrEdit}
                onMouseDown={handleMouseDown}
                disabled={!selectedCellParams}
                color="error" variant="outlined"
            >
                {cellMode === 'edit' ? 'Save' : 'Edit'}
            </Button>
            <Button
                onClick={handleCancel}
                onMouseDown={handleMouseDown}
                disabled={cellMode === 'view'}
                color="warning" variant="outlined"
                sx={{ ml: 2 }}
            >
                Cancel
            </Button>
        </Box>
    );
}


export default function InventoryList() {

    const classes = useStyles();

    const [loading, setLoading] = React.useState(false);

    const today = dayjs().add(30, 'minutes');

    //...........................................Snackbar for notifications..........................................//
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbar, setSnackbar] = React.useState(null);
    const handleCloseSnackbar = () => setSnackbar(null);
    const [snackbarMessage, setSnackbarMessage] = useState("");

    //Function for pagination
    const [branch, setBranch] = React.useState([]);
    const [transformerCode, setTransformerCode] = React.useState("");
    const [pssId, setPssId] = React.useState("");

    const [rowCount, setRowCount] = React.useState(0);
    const [tableData, setTableData] = React.useState([])


    const [paginationModel, setPaginationModel] = React.useState({
        page: 0,
        pageSize: 100,
    });


    const [isExportButtonEnabled, setExportButtonEnabled] = useState(false);


    // Save and Edit
    const [selectedCellParams, setSelectedCellParams] = React.useState(null);
    const [cellModesModel, setCellModesModel] = React.useState({});

    const handleCellFocus = React.useCallback((event) => {
        const row = event.currentTarget.parentElement;
        const id = row.dataset.id;
        const field = event.currentTarget.dataset.field;
        setSelectedCellParams({ id, field });
    }, []);

    const cellMode = React.useMemo(() => {
        if (!selectedCellParams) {
            return 'view';
        }
        const { id, field } = selectedCellParams;
        return cellModesModel[id]?.[field]?.mode || 'view';
    }, [cellModesModel, selectedCellParams]);

    const handleCellKeyDown = React.useCallback(
        (params, event) => {
            if (cellMode === 'edit') {
                // Prevents calling event.preventDefault() if Tab is pressed on a cell in edit mode
                event.defaultMuiPrevented = true;
            }
        },
        [cellMode],
    );

    const handleCellEditStop = React.useCallback((params, event) => {
        if (params.isEditable) {
            event.defaultMuiPrevented = true;

        } else {
            setSnackbarOpen(true);;
            setSnackbarMessage("Non-editable column");
            setTimeout(function () {
                setSnackbarOpen(false);
            }, 1000);
        }
        
    }, []);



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
                field: "transformer_code",
                flex: 0.8,
                headerName: "Substation ID",
                headerAlign: "left"
            },
            {
                field: "section_id",
                headerName: "Section ID",
                flex: 1.5,
                editable: true,
                headerAlign: "left"
            },
            {
                field: "feeder_id",
                headerName: "Feeder ID",
                flex: 1,
                editable: true,
                headerAlign: "left"
            },
            {
                field: "pss_id",
                headerName: "PSS ID",
                flex: 1,
                editable: true,
                headerAlign: "left"
            }
        ], []
    );

    const processRowUpdate = React.useCallback(
        async (params, event, newRow) => {
            if (params.isEditable) {
                event.defaultMuiPrevented = true;
                console.log(params);
                setSnackbar({ children: 'Row Updated Successfully', severity: 'success' });
            } else {
                setSnackbar({ children: 'Non editable field', severity: 'error' });
            }
        },
        [],
    );

    const handleProcessRowUpdateError = React.useCallback((error) => {
        setSnackbar({ children: error.message, severity: 'error' });
    }, []);


    const getInventoryData = async () => {
        setLoading(true);
        axios.get(`${process.env.REACT_APP_API_URL}/api/outageservice/ui-handler/asset-data?branch=` + branch + `&transformerCode=` + transformerCode + `&pssId=` + pssId + `&offSet=` + paginationModel.page + `&limit=` + paginationModel.pageSize)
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


    //Headers for csv file
    const csvHeaders = [
        { label: "Branch", key: "branch" },
        { label: "CSC", key: "csc" },
        { label: "Substation_ID", key: "transformer_code" },
        { label: "Section Id", key: "section_id" },
        { label: "Feeder Id", key: "feeder_id" },
        { label: "Pss Id", key: "pss_id" }
    ];


    return (

        <Box>
            {!!snackbar && (
                <Snackbar
                    open
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    onClose={handleCloseSnackbar}
                    autoHideDuration={6000}
                >
                    <Alert {...snackbar} onClose={handleCloseSnackbar} />
                </Snackbar>
            )}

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
                marginBottom="40px">
                <Box
                    sx={{
                        maxWidth: 200,
                        minWidth: 200,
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
                    padding="10px">
                    <TextField
                        size="small"
                        label="Substation ID"
                        sx={{ width: 150 }} padding="10px"
                        onChange={(e) => {
                            setTransformerCode(e.target.value.trim());
                        }}
                    />
                </Box>

                <Box
                    padding="10px">
                    <TextField
                        size="small"
                        label="PSS ID"
                        sx={{ width: 250 }} padding="10px"
                        onChange={(e) => {
                            setPssId(e.target.value.trim());
                        }}
                    />
                </Box>
            </Box>


            <Box display="flex"
                gap="40px"
                marginBottom="20px">

                <Box>
                    <CSVLink data={tableData} headers={csvHeaders} filename={"INVENTORY_LOG_" + today.format('YYYY_MM_DD') + ".csv"}>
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
                    <Button color="success" variant="contained" sx={{ borderRadius: '10px' }} onClick={getInventoryData}>
                        <SearchIcon />Search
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
                                    getInventoryData();
                                }
                                }

                                processRowUpdate={processRowUpdate}
                                onProcessRowUpdateError={handleProcessRowUpdateError}

                                onCellKeyDown={handleCellKeyDown}
                                cellModesModel={cellModesModel}
                                onCellEditStop={processRowUpdate}
                                onCellModesModelChange={(model) => setCellModesModel(model)}

                                slots={{
                                    toolbar: EditToolbar,
                                }}
                                slotProps={{
                                    toolbar: {
                                        cellMode,
                                        selectedCellParams,
                                        setSelectedCellParams,
                                        cellModesModel,
                                        setCellModesModel,
                                    },
                                    cell: {
                                        onFocus: handleCellFocus,
                                    },
                                }}
                            />
                        </CardBody>
                    </Card>
                </GridItem>
            </GridContainer>
        </Box>
  );
}

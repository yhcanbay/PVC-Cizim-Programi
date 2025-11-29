import React from 'react';
import { Button, Stack, Typography } from '@mui/material';
import { ORIENTATION } from './constants';

const ControlPanel = ({ onAddMullion }) => {
    return (
        <Stack spacing={2}>
            <Typography variant="body2">Select an area to split.</Typography>
            <Button
                variant="contained"
                onClick={() => onAddMullion(ORIENTATION.VERTICAL)}
            >
                Add Vertical Mullion
            </Button>
            <Button
                variant="contained"
                onClick={() => onAddMullion(ORIENTATION.HORIZONTAL)}
            >
                Add Horizontal Mullion
            </Button>
        </Stack>
    );
};

export default ControlPanel;

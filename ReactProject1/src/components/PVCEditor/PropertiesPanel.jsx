import React from 'react';
import { Stack, FormControl, InputLabel, Select, MenuItem, Typography } from '@mui/material';
import { ITEM_TYPES, SASH_TYPES, FILLING_TYPES } from './constants';

const PropertiesPanel = ({ selectedId, data, onChange }) => {
    // Helper to find node by id
    const findNode = (node, id) => {
        if (node.id === id) return node;
        if (node.children) {
            for (let child of node.children) {
                const found = findNode(child, id);
                if (found) return found;
            }
        }
        return null;
    };

    const selectedNode = selectedId ? findNode(data, selectedId) : null;

    if (!selectedNode) {
        return <Typography>Select an item to edit properties.</Typography>;
    }

    if (selectedNode.type !== ITEM_TYPES.SASH) {
        return <Typography>Properties available for Sash/Leaf only.</Typography>;
    }

    const handleChange = (field, value) => {
        onChange(selectedId, { [field]: value });
    };

    return (
        <Stack spacing={2}>
            <Typography variant="subtitle1">Sash Properties</Typography>

            <FormControl fullWidth>
                <InputLabel>Opening Type</InputLabel>
                <Select
                    value={selectedNode.sashType || SASH_TYPES.FIXED}
                    label="Opening Type"
                    onChange={(e) => handleChange('sashType', e.target.value)}
                >
                    <MenuItem value={SASH_TYPES.FIXED}>Fixed</MenuItem>
                    <MenuItem value={SASH_TYPES.LEFT_WINDOW}>Left Opening Window</MenuItem>
                    <MenuItem value={SASH_TYPES.RIGHT_WINDOW}>Right Opening Window</MenuItem>
                    <MenuItem value={SASH_TYPES.TILT_TURN}>Tilt & Turn</MenuItem>
                    <MenuItem value={SASH_TYPES.LEFT_DOOR}>Left Opening Door</MenuItem>
                    <MenuItem value={SASH_TYPES.RIGHT_DOOR}>Right Opening Door</MenuItem>
                    <MenuItem value={SASH_TYPES.TRANSOM}>Transom (Vasistas)</MenuItem>
                </Select>
            </FormControl>

            <FormControl fullWidth>
                <InputLabel>Filling</InputLabel>
                <Select
                    value={selectedNode.filling || FILLING_TYPES.GLASS_DOUBLE}
                    label="Filling"
                    onChange={(e) => handleChange('filling', e.target.value)}
                >
                    <MenuItem value={FILLING_TYPES.GLASS_SINGLE}>Single Glass</MenuItem>
                    <MenuItem value={FILLING_TYPES.GLASS_DOUBLE}>Double Glass</MenuItem>
                    <MenuItem value={FILLING_TYPES.PANEL}>Panel (Lambiri)</MenuItem>
                </Select>
            </FormControl>
        </Stack>
    );
};

export default PropertiesPanel;

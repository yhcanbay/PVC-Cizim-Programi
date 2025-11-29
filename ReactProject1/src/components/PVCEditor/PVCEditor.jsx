import React, { useState } from 'react';
import { Box, Paper, Typography, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import { ITEM_TYPES, SASH_TYPES, FILLING_TYPES, ORIENTATION } from './constants';
import CanvasRenderer from './CanvasRenderer';
import ControlPanel from './ControlPanel';
import PropertiesPanel from './PropertiesPanel';

const initialWindow = {
    id: 'root',
    type: ITEM_TYPES.FRAME,
    width: 1500,
    height: 1500,
    children: [
        {
            id: 'sash-1',
            type: ITEM_TYPES.SASH,
            sashType: SASH_TYPES.FIXED,
            filling: FILLING_TYPES.GLASS_DOUBLE,
        }
    ]
};

const PVCEditor = () => {
    const [windowData, setWindowData] = useState(initialWindow);
    const [selectedId, setSelectedId] = useState(null);
    const [splitDialogOpen, setSplitDialogOpen] = useState(false);
    const [splitOrientation, setSplitOrientation] = useState(null);
    const [splitOffset, setSplitOffset] = useState('');

    // Helper to generate unique IDs
    const generateId = () => Math.random().toString(36).substr(2, 9);

    const handleOpenSplitDialog = (orientation) => {
        if (!selectedId) return;
        setSplitOrientation(orientation);
        setSplitDialogOpen(true);
        setSplitOffset(''); // Reset
    };

    const handleConfirmSplit = () => {
        if (!selectedId || !splitOrientation) return;

        const offset = parseFloat(splitOffset);
        // If offset is NaN or 0, we treat it as equal split (default behavior if we want, or enforce input)
        // Let's enforce input or default to half? 
        // User said "kayıtlar da ancak uzunluk alınarak yerleştirilebilsin" -> "mullions can only be placed by taking length".
        // So we should probably require it or default to center.

        setWindowData(prevData => {
            const newData = JSON.parse(JSON.stringify(prevData)); // Deep copy

            const splitNode = (node) => {
                if (node.id === selectedId) {
                    if (node.type === ITEM_TYPES.SASH) {
                        node.type = ITEM_TYPES.FRAME;
                        node.orientation = splitOrientation;

                        // If we have an offset, we need to store it.
                        // Where to store? On the first child? Or on the parent?
                        // Parent needs to know how to layout children.
                        // Let's store `size` on the first child.

                        const child1 = {
                            id: generateId(),
                            type: ITEM_TYPES.SASH,
                            sashType: SASH_TYPES.FIXED,
                            filling: node.filling,
                        };

                        if (offset > 0) {
                            child1.size = offset;
                        }

                        node.children = [
                            child1,
                            {
                                id: generateId(),
                                type: ITEM_TYPES.SASH,
                                sashType: SASH_TYPES.FIXED,
                                filling: node.filling,
                            }
                        ];

                        delete node.sashType;
                        delete node.filling;
                    }
                    else if (node.type === ITEM_TYPES.FRAME) {
                        if (node.orientation === splitOrientation) {
                            // Adding a child to existing frame.
                            // If we have offset, it applies to the NEW child? 
                            // Or are we splitting a specific child of this frame?
                            // Usually we select a SASH to split.
                            // If we select a FRAME, it's ambiguous.
                            alert("Please select a Sash (Glass area) to split.");
                        } else {
                            alert("Please select a Sash (Glass area) to split.");
                        }
                    }
                    return true;
                }

                if (node.children) {
                    for (let child of node.children) {
                        if (splitNode(child)) return true;
                    }
                }
                return false;
            };

            splitNode(newData);
            return newData;
        });

        setSplitDialogOpen(false);
    };

    const handleUpdateProperties = (id, updates) => {
        setWindowData(prevData => {
            const newData = JSON.parse(JSON.stringify(prevData));

            const updateNode = (node) => {
                if (node.id === id) {
                    Object.assign(node, updates);
                    return true;
                }
                if (node.children) {
                    for (let child of node.children) {
                        if (updateNode(child)) return true;
                    }
                }
                return false;
            };

            updateNode(newData);
            return newData;
        });
    };

    const handleRootSizeChange = (prop, value) => {
        const val = parseFloat(value);
        if (isNaN(val)) return;
        setWindowData(prev => ({ ...prev, [prop]: val }));
    };

    return (
        <Box sx={{ display: 'flex', height: '100vh', gap: 2, p: 2, bgcolor: '#f5f5f5' }}>
            <Paper sx={{ width: 300, p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Typography variant="h6">Dimensions</Typography>
                <TextField
                    label="Width (mm)"
                    type="number"
                    value={windowData.width}
                    onChange={(e) => handleRootSizeChange('width', e.target.value)}
                    size="small"
                />
                <TextField
                    label="Height (mm)"
                    type="number"
                    value={windowData.height}
                    onChange={(e) => handleRootSizeChange('height', e.target.value)}
                    size="small"
                />

                <Typography variant="h6">Controls</Typography>
                <ControlPanel onAddMullion={handleOpenSplitDialog} />
            </Paper>

            <Paper sx={{ flex: 1, p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                <CanvasRenderer data={windowData} onSelect={setSelectedId} selectedId={selectedId} />
            </Paper>

            <Paper sx={{ width: 300, p: 2 }}>
                <Typography variant="h6" gutterBottom>Properties</Typography>
                <PropertiesPanel selectedId={selectedId} data={windowData} onChange={handleUpdateProperties} />
            </Paper>

            <Dialog open={splitDialogOpen} onClose={() => setSplitDialogOpen(false)}>
                <DialogTitle>Add Mullion</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        Enter the size for the first section (mm). Leave empty for equal split.
                    </Typography>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Size (mm)"
                        type="number"
                        fullWidth
                        value={splitOffset}
                        onChange={(e) => setSplitOffset(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSplitDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirmSplit}>Split</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PVCEditor;

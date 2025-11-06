import React, { useState } from "react";
import { Stage, Layer, Rect, Line } from "react-konva";
import { Box, Button, Drawer, Typography } from "@mui/material";

export default function App() {
  const [frame, setFrame] = useState({ width: 800, height: 500 });
  const [records, setRecords] = useState([]);
  const [mode, setMode] = useState(null);
  const [dragging, setDragging] = useState(null);

  const handleCanvasClick = (e) => {
    if (!mode) return;
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();

    if (mode === "horizontal") {
      setRecords([
        ...records,
        { id: Date.now(), type: "horizontal", y: pos.y },
      ]);
    } else if (mode === "vertical") {
      setRecords([...records, { id: Date.now(), type: "vertical", x: pos.x }]);
    }
  };

  const handleDragMove = (id, e) => {
    const newPos = e.target.position();
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? r.type === "horizontal"
            ? { ...r, y: newPos.y }
            : { ...r, x: newPos.x }
          : r
      )
    );
  };

  const exportData = () => {
    const data = {
      frame,
      records,
    };
    console.log(JSON.stringify(data, null, 2));
    alert("Veri konsola yazdırıldı (JSON formatında).");
  };

  return (
    <Box display="flex" justifyContent="center" alignItems="left" height="100vh">
      <Drawer display="flex" variant="permanent" anchor="left">
        <Box p={2} width={180}>
          <Typography variant="h6">Araçlar</Typography>
          <Button
            fullWidth
            sx={{ mt: 2 }}
            variant={mode === "horizontal" ? "contained" : "outlined"}
            onClick={() => setMode("horizontal")}
          >
            Yatay Kayıt
          </Button>
          <Button
            fullWidth
            sx={{ mt: 1 }}
            variant={mode === "vertical" ? "contained" : "outlined"}
            onClick={() => setMode("vertical")}
          >
            Dikey Kayıt
          </Button>
          <Button
            fullWidth
            sx={{ mt: 3 }}
            variant="contained"
            color="success"
            onClick={exportData}
          >
            Veriyi Export Et
          </Button>
        </Box>
      </Drawer>

      <Box flex={1} marginLeft={"500px"} display="flex" justifyContent="center" alignItems="center">
        <Stage
          width={frame.width + 50}
          height={frame.height + 50}
          onMouseDown={handleCanvasClick}
          style={{ background: "#f8f8f8", border: "1px solid #ccc" }}
        >
          <Layer>
            {/* Frame */}
            <Rect
              x={25}
              y={25}
              width={frame.width}
              height={frame.height}
              stroke="black"
              strokeWidth={2}
            />
            {/* Records */}
            {records.map((r) =>
              r.type === "horizontal" ? (
                <Line
                  key={r.id}
                  points={[25, r.y, 25 + frame.width, r.y]}
                  stroke="blue"
                  strokeWidth={3}
                  draggable
                  onDragMove={(e) => handleDragMove(r.id, e)}
                />
              ) : (
                <Line
                  key={r.id}
                  points={[r.x, 25, r.x, 25 + frame.height]}
                  stroke="red"
                  strokeWidth={3}
                  draggable
                  onDragMove={(e) => handleDragMove(r.id, e)}
                />
              )
            )}
          </Layer>
        </Stage>
      </Box>
    </Box>
  );
}

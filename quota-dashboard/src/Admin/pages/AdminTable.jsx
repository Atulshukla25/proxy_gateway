import { useState ,useEffect} from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton,
  Button, Box, Typography, TablePagination
} from "@mui/material";

import {
  ShieldCheck, Monitor, Clock, Copy,
  CheckCircle2, Zap, Power
} from "lucide-react";

import { useAdminStore } from "../store/useAdminStore";

export default function AdminTable() {
    
  const { allAliases, fetchGlobalInventory, isLoading, error,total } = useAdminStore();
  const [copiedId, setCopiedId] = useState(null);

  // ✅ pagination state
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const toggleStatus = useAdminStore((state) => state.toggleStatus);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // ✅ slice data based on page + limit
  const paginatedData = allAliases
  useEffect(() => {
    fetchGlobalInventory(page + 1, rowsPerPage); // API = 1-based
  }, [page, rowsPerPage]);
  return (
    <Paper elevation={0}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Developer Identity</TableCell>
              <TableCell>Network</TableCell>
              <TableCell>Usage</TableCell>
              <TableCell>Scope</TableCell>
              <TableCell align="right">Access Control</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedData.map((alias) => {
              const usagePercent = Math.min(
                (alias.used_quota / alias.requested_quota) * 100,
                100
              );

              const isActive = alias.status === "active";

              return (
                <TableRow key={alias.alias_key} hover>
                  
                  {/* Identity */}
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <ShieldCheck size={16} />

                      <Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography fontFamily="monospace" fontWeight="bold">
                            {alias.alias_key}
                          </Typography>

                          <IconButton size="small" onClick={() => copyToClipboard(alias.alias_key)}>
                            {copiedId === alias.alias_key
                              ? <CheckCircle2 size={14} />
                              : <Copy size={14} />}
                          </IconButton>
                        </Box>

                        <Typography variant="caption" color="text.secondary">
                          <Clock size={10} style={{ marginRight: 4 }} />
                          {new Date(alias.created_at).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {/* Network */}
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace">
                      <Monitor size={12} /> {alias.ip_address}
                    </Typography>

                    <Typography variant="caption">
                      <Zap size={10} /> {alias.expected_concurrency}
                    </Typography>
                  </TableCell>

                  {/* Usage */}
                  <TableCell>
                    <Box
                      sx={{
                        width: "100%",
                        height: 6,
                        backgroundColor: "#eee",
                        borderRadius: 5,
                        overflow: "hidden"
                      }}
                    >
                      <Box
                        sx={{
                          width: `${usagePercent}%`,
                          height: "100%",
                          backgroundColor: usagePercent > 85 ? "red" : "blue"
                        }}
                      />
                    </Box>

                    <Typography variant="caption">
                      {usagePercent.toFixed(1)}% Consumed
                    </Typography>
                  </TableCell>

                  {/* Scope */}
                  <TableCell>
                    <Typography fontWeight="bold">
                      {alias.purpose}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {alias.domains.join(", ")}
                    </Typography>
                  </TableCell>

                  {/* Toggle */}
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => toggleStatus(alias.alias_key, alias.status)}
                      startIcon={<Power size={14} />}
                      color={isActive ? "success" : "inherit"}
                    >
                      {isActive ? "Active" : "Disabled"}
                    </Button>
                  </TableCell>

                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ✅ Pagination UI */}
      <TablePagination
        component="div"
        count={total}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 10, 25, 50]}
      />
    </Paper>
  );
}
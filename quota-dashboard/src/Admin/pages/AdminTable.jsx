import { useState, useEffect } from "react";
import {
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton,
  Button, Box, Typography, TablePagination,
  useTheme, useMediaQuery, Card, CardContent, Divider
} from "@mui/material";

import {
  ShieldCheck, Monitor, Clock, Copy,
  CheckCircle2, Power, Globe
} from "lucide-react";

import { useAdminStore } from "../store/useAdminStore";

export default function AdminTable() {
  const theme = useTheme();
  // Checks if the screen is smaller than 'md' (900px)
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const { allAliases, fetchGlobalInventory, total } = useAdminStore();
  const [copiedId, setCopiedId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const toggleStatus = useAdminStore((state) => state.toggleStatus);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    fetchGlobalInventory(page + 1, rowsPerPage);
  }, [page, rowsPerPage, fetchGlobalInventory]);

  // Shared Logic for UI Components
  const StatusButton = ({ alias }) => (
    <Button
      size="small"
      variant="outlined"
      fullWidth={isMobile}
      onClick={() => toggleStatus(alias.alias_key, alias.status)}
      startIcon={<Power size={14} />}
      color={alias.status === "active" ? "success" : "inherit"}
    >
      {alias.status === "active" ? "Active" : "Disabled"}
    </Button>
  );

  const UsageBar = ({ used, requested }) => {
    const percent = Math.min((used / requested) * 100, 100);
    return (
      <Box sx={{ width: "100%", mt: 0.5 }}>
        <Box sx={{ width: "100%", height: 6, backgroundColor: "#eee", borderRadius: 5, overflow: "hidden" }}>
          <Box sx={{ width: `${percent}%`, height: "100%", backgroundColor: percent > 85 ? "red" : "blue" }} />
        </Box>
        <Typography variant="caption">{percent.toFixed(1)}% Consumed</Typography>
      </Box>
    );
  };

  return (
    <Paper elevation={0} sx={{ width: '100%', overflow: 'hidden' }}>
      {!isMobile ? (
        /* Desktop View: Standard Table */
        <TableContainer>
          <Table>
            <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <TableRow>
                <TableCell>Developer Identity</TableCell>
                <TableCell>Network</TableCell>
                <TableCell>Usage</TableCell>
                <TableCell>Scope</TableCell>
                <TableCell align="right">Access Control</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allAliases.map((alias) => (
                <TableRow key={alias.alias_key} hover>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <ShieldCheck size={16} />
                      <Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="body2" fontFamily="monospace" fontWeight="bold">
                            {alias.alias_key}
                          </Typography>
                          <IconButton size="small" onClick={() => copyToClipboard(alias.alias_key)}>
                            {copiedId === alias.alias_key ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                          </IconButton>
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                          <Clock size={10} style={{ marginRight: 4 }} />
                          {new Date(alias.created_at).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Monitor size={12} /> {alias.ip_address}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ minWidth: 150 }}>
                    <UsageBar used={alias.used_quota} requested={alias.requested_quota} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">{alias.purpose}</Typography>
                    <Typography variant="caption" color="text.secondary">{alias.domains.join(", ")}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <StatusButton alias={alias} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        /* Mobile View: List of Cards */
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {allAliases.map((alias) => (
            <Card key={alias.alias_key} variant="outlined" sx={{ borderRadius: 2 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box>
                    <Typography variant="caption" color="primary" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <ShieldCheck size={12} /> IDENTITY
                    </Typography>
                    <Typography variant="body1" fontFamily="monospace" fontWeight="bold">
                      {alias.alias_key}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => copyToClipboard(alias.alias_key)}>
                    {copiedId === alias.alias_key ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                  </IconButton>
                </Box>

                <Box display="flex" flexWrap="wrap" gap={2} mb={2}>
                  <Box flex={1} minWidth="120px">
                    <Typography variant="caption" color="text.secondary">IP ADDRESS</Typography>
                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Monitor size={12} /> {alias.ip_address}
                    </Typography>
                  </Box>
                  <Box flex={1} minWidth="120px">
                    <Typography variant="caption" color="text.secondary">PURPOSE</Typography>
                    <Typography variant="body2" fontWeight="medium">{alias.purpose}</Typography>
                  </Box>
                </Box>

                <Box mb={2}>
                  <Typography variant="caption" color="text.secondary">USAGE</Typography>
                  <UsageBar used={alias.used_quota} requested={alias.requested_quota} />
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Globe size={12}/> {alias.domains[0]} {alias.domains.length > 1 && `+${alias.domains.length - 1}`}
                    </Typography>
                    <StatusButton alias={alias} />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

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
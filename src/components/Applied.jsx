import React, { useState } from 'react';
import Paper from '@mui/material/Paper';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Typography,
  TextField,
  TablePagination,
  Box,
  Button,
  Switch
} from '@mui/material';
import { Edit, Delete } from '@mui/icons-material';
import Swal from 'sweetalert2'; // Import SweetAlert2
import { useNavigate } from 'react-router-dom';

export default function Applied() {
  const initialRows = [
    { id: 1, firstName: 'John', lastName: 'Doe', organization: 'ABC Corp', email: 'john@example.com', mobile: '123-456-7890', gstNo: 'GST123', address: '123 Main St', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPZWnJ4bvQoGMHx8_mpInL7yIEQDsgRPPCYw&s' },
    { id: 2, firstName: 'Jane', lastName: 'Smith', organization: 'XYZ Ltd', email: 'jane@example.com', mobile: '987-654-3210', gstNo: 'GST456', address: '456 Oak Rd', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPZWnJ4bvQoGMHx8_mpInL7yIEQDsgRPPCYw&s' },
    { id: 3, firstName: 'John', lastName: 'Doe', organization: 'ABC Corp', email: 'john@example.com', mobile: '123-456-7890', gstNo: 'GST123', address: '123 Main St', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPZWnJ4bvQoGMHx8_mpInL7yIEQDsgRPPCYw&s' },
    { id: 4, firstName: 'Jane', lastName: 'Smith', organization: 'XYZ Ltd', email: 'jane@example.com', mobile: '987-654-3210', gstNo: 'GST456', address: '456 Oak Rd', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPZWnJ4bvQoGMHx8_mpInL7yIEQDsgRPPCYw&s' },
    { id: 5, firstName: 'John', lastName: 'Doe', organization: 'ABC Corp', email: 'john@example.com', mobile: '123-456-7890', gstNo: 'GST123', address: '123 Main St', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQPZWnJ4bvQoGMHx8_mpInL7yIEQDsgRPPCYw&s' },
  ];
  
  const [rows, setRows] = useState(initialRows);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [editRow, setEditRow] = useState(null);
  const [sorting, setSorting] = useState({ column: 'firstName', order: 'asc' });  // Default sorting
const navigate = useNavigate();
  // Filter rows based on the search term
  const filteredRows = rows.filter(row =>
    row.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.mobile.includes(searchTerm) ||
    row.gstNo.includes(searchTerm) ||
    row.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort the rows based on selected column and order
  const sortedRows = filteredRows.sort((a, b) => {
    const isAsc = sorting.order === 'asc';
    if (a[sorting.column] < b[sorting.column]) {
      return isAsc ? -1 : 1;
    }
    if (a[sorting.column] > b[sorting.column]) {
      return isAsc ? 1 : -1;
    }
    return 0;
  });

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Handle open edit modal
  const handleOpenEdit = (row) => {
    setEditRow(row);
  };

  // Handle save edited data
  const handleSaveEdit = () => {
    setRows(rows.map((row) => (row.id === editRow.id ? editRow : row)));
    setEditRow(null);
  };

  // Handle delete with SweetAlert2 confirmation
  const handleDelete = (row) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    }).then((result) => {
      if (result.isConfirmed) {
        setRows(rows.filter((r) => r.id !== row.id));
        Swal.fire('Deleted!', 'The customer has been deleted.', 'success');
      }
    });
  };

  const handleAddUserClick = () => {
    navigate('/dashboard/add-user'); // Navigate to the Add User page
  };
  // Handle sorting toggle
  const handleSort = (column) => {
    const isAsc = sorting.column === column && sorting.order === 'asc';
    setSorting({ column, order: isAsc ? 'desc' : 'asc' });
  };

  return (
    <>
      <Paper sx={{ height: '72vh', width: '100%', display: 'flex', marginTop: 2, flexDirection: 'column', padding: '20px', boxSizing: 'border-box', backgroundColor: '#c9cfcd' }}>
        {/* Heading and Search Field Inline */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', fontFamily: "'Poppins', sans-serif" }}>
            Applied Customer
          </Typography>
          {/* Flex container for Search and Add User */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TextField label="Search" variant="outlined" size="small" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} sx={{ width: '200px' }} />
            {/* "Add User" Button */}
            <Button variant="contained" color="primary" onClick={handleAddUserClick}>
              Add User
            </Button>
          </Box>
        </div>

        {/* Table Container with Fixed Height */}
        <TableContainer component={Paper} style={{ marginTop: 20, width: '100%', overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}>
                  ID
                </TableCell>
                <TableCell style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}>
                  Logo
                </TableCell> {/* Image Column */}

                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('firstName')}
                >
                  First Name {sorting.column === 'firstName' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('lastName')}
                >
                  Last Name {sorting.column === 'lastName' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('organization')}
                >
                  Organization Name {sorting.column === 'organization' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('email')}
                >
                  Email {sorting.column === 'email' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('mobile')}
                >
                  Mobile {sorting.column === 'mobile' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('gstNo')}
                >
                  GST No {sorting.column === 'gstNo' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell
                  style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}
                  onClick={() => handleSort('address')}
                >
                  Address {sorting.column === 'address' && (sorting.order === 'asc' ? '🔼' : '🔽')}
                </TableCell>
                <TableCell style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 'bold', position: 'sticky', top: 0, backgroundColor: '#e5d9d7', zIndex: 1 }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.id}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>
                    <img src={row.imageUrl} alt="Customer" style={{ width: '50px', height: '50px', borderRadius: '50%' }} />
                  </TableCell> {/* Image Column */}

                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.firstName}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.lastName}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.organization}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.email}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.mobile}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.gstNo}</TableCell>
                  <TableCell sx={{ fontFamily: "'Poppins', sans-serif", padding: 3.8 }}>{row.address}</TableCell>
                  <TableCell>
                    <IconButton color="primary" aria-label="edit" onClick={() => handleOpenEdit(row)}>
                      <Edit />
                    </IconButton>
                    <IconButton color="secondary" aria-label="delete" onClick={() => handleDelete(row)}>
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Pagination Component outside of the Paper */}
      <TablePagination
        rowsPerPageOptions={[5, 15, 20, 50, 100]}
        component="div"
        count={filteredRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{ width: '100%', padding: '10px 20px', boxSizing: 'border-box' }}
      />

      {/* Footer Section with Copyright Information */}
      <Box sx={{ marginTop: 0, textAlign: 'center', width: '100%' }}>
        <Typography sx={{ fontFamily: "'Poppins', sans-serif" }} variant="body2" color="text.secondary">
          Copyright@ xetabot.com 2024
        </Typography>
      </Box>
    </>
  );
}

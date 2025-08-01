import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Snackbar,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';

const HowToPlay = () => {
  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [editMode, setEditMode] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedInstruction, setSelectedInstruction] = useState(null);

  useEffect(() => {
    fetchInstructions();
  }, []);

  const fetchInstructions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/admin/instructions');
      setInstructions(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching instructions:', err);
      setError('Failed to load instructions');
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleAddInstruction = () => {
    setOpenAddDialog(true);
  };

  const handleEditInstruction = (instruction) => {
    setSelectedInstruction(instruction);
    editFormik.setValues({
      title: instruction.title,
      content: instruction.content,
      order: instruction.order,
    });
    setEditMode(true);
  };

  const handleDeleteClick = (instruction) => {
    setSelectedInstruction(instruction);
    setOpenDeleteDialog(true);
  };

  const handleDeleteInstruction = async () => {
    if (!selectedInstruction) return;

    try {
      await api.delete(`/api/admin/instructions/${selectedInstruction._id}`);
      setInstructions((prev) =>
        prev.filter((instruction) => instruction._id !== selectedInstruction._id)
      );
      showSnackbar('Instruction deleted successfully');
      setOpenDeleteDialog(false);
      setSelectedInstruction(null);
    } catch (err) {
      console.error('Error deleting instruction:', err);
      showSnackbar('Failed to delete instruction', 'error');
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setSelectedInstruction(null);
    editFormik.resetForm();
  };

  const addFormik = useFormik({
    initialValues: {
      title: '',
      content: '',
      order: instructions.length + 1,
    },
    validationSchema: Yup.object({
      title: Yup.string().required('Title is required'),
      content: Yup.string().required('Content is required'),
      order: Yup.number().required('Order is required').min(1, 'Order must be at least 1'),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        const response = await api.post('/api/admin/instructions', values);
        setInstructions([...instructions, response.data.data]);
        showSnackbar('Instruction added successfully');
        setOpenAddDialog(false);
        resetForm();
      } catch (err) {
        console.error('Error adding instruction:', err);
        showSnackbar('Failed to add instruction', 'error');
      }
    },
  });

  const editFormik = useFormik({
    initialValues: {
      title: '',
      content: '',
      order: 1,
    },
    validationSchema: Yup.object({
      title: Yup.string().required('Title is required'),
      content: Yup.string().required('Content is required'),
      order: Yup.number().required('Order is required').min(1, 'Order must be at least 1'),
    }),
    onSubmit: async (values) => {
      if (!selectedInstruction) return;

      try {
        const response = await api.put(
          `/api/admin/instructions/${selectedInstruction._id}`,
          values
        );
        setInstructions((prev) =>
          prev.map((instruction) =>
            instruction._id === selectedInstruction._id ? response.data.data : instruction
          )
        );
        showSnackbar('Instruction updated successfully');
        setEditMode(false);
        setSelectedInstruction(null);
      } catch (err) {
        console.error('Error updating instruction:', err);
        showSnackbar('Failed to update instruction', 'error');
      }
    },
  });

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '300px',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error && !instructions.length) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">How To Play Instructions</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddInstruction}
        >
          Add Instruction
        </Button>
      </Box>

      {instructions.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1">
            No instructions found. Click the "Add Instruction" button to create one.
          </Typography>
        </Paper>
      ) : (
        <Box>
          {instructions
            .sort((a, b) => a.order - b.order)
            .map((instruction) => (
              <Accordion key={instruction._id} sx={{ mb: 2 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    <Typography sx={{ flexGrow: 1 }}>
                      {instruction.order}. {instruction.title}
                    </Typography>
                    <Box sx={{ display: 'flex', mr: 2 }}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditInstruction(instruction);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(instruction);
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography
                    variant="body1"
                    sx={{ whiteSpace: 'pre-wrap' }}
                    dangerouslySetInnerHTML={{ __html: instruction.content }}
                  />
                </AccordionDetails>
              </Accordion>
            ))}
        </Box>
      )}

      {editMode && selectedInstruction && (
        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Edit Instruction
          </Typography>
          <form onSubmit={editFormik.handleSubmit}>
            <TextField
              fullWidth
              id="title"
              name="title"
              label="Title"
              value={editFormik.values.title}
              onChange={editFormik.handleChange}
              error={editFormik.touched.title && Boolean(editFormik.errors.title)}
              helperText={editFormik.touched.title && editFormik.errors.title}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              id="content"
              name="content"
              label="Content"
              multiline
              rows={6}
              value={editFormik.values.content}
              onChange={editFormik.handleChange}
              error={editFormik.touched.content && Boolean(editFormik.errors.content)}
              helperText={editFormik.touched.content && editFormik.errors.content}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              id="order"
              name="order"
              label="Order"
              type="number"
              value={editFormik.values.order}
              onChange={editFormik.handleChange}
              error={editFormik.touched.order && Boolean(editFormik.errors.order)}
              helperText={editFormik.touched.order && editFormik.errors.order}
              sx={{ mb: 2 }}
            />
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                color="secondary"
                startIcon={<CancelIcon />}
                onClick={handleCancelEdit}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                disabled={!editFormik.isValid || editFormik.isSubmitting}
              >
                Save Changes
              </Button>
            </Box>
          </form>
        </Paper>
      )}

      {/* Add Instruction Dialog */}
      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Instruction</DialogTitle>
        <form onSubmit={addFormik.handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth
              id="title"
              name="title"
              label="Title"
              value={addFormik.values.title}
              onChange={addFormik.handleChange}
              error={addFormik.touched.title && Boolean(addFormik.errors.title)}
              helperText={addFormik.touched.title && addFormik.errors.title}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              id="content"
              name="content"
              label="Content"
              multiline
              rows={6}
              value={addFormik.values.content}
              onChange={addFormik.handleChange}
              error={addFormik.touched.content && Boolean(addFormik.errors.content)}
              helperText={addFormik.touched.content && addFormik.errors.content}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              id="order"
              name="order"
              label="Order"
              type="number"
              value={addFormik.values.order}
              onChange={addFormik.handleChange}
              error={addFormik.touched.order && Boolean(addFormik.errors.order)}
              helperText={addFormik.touched.order && addFormik.errors.order}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={!addFormik.isValid || addFormik.isSubmitting}
            >
              Add Instruction
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Instruction</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the instruction "{selectedInstruction?.title}"? This
            action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteInstruction} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default HowToPlay;
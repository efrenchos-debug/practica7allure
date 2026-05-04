const directoryData = {
  validEmployee: {
    name: 'Peter Mac Anderson',
    jobTitle: 'Chief Financial Officer',
    location: 'New York Sales Office'
  },
  invalidEmployee: {
    name: 'Empleado Inexistente',
    jobTitle: 'QA Lead',
    location: 'Texas'
  },
  searchByEmployeeName: {
    name: 'Peter Mac Anderson'
  },
  searchByJobTitle: {
    jobTitle: 'Chief Financial Officer'
  },
  searchByLocation: {
    location: 'New York Sales Office'
  }
};

module.exports = { directoryData };
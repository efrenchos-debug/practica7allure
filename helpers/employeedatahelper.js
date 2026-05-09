async function createEmployee(pimPage, employeeData) {
  await pimPage.openFromMenu();

  await pimPage.clickAddEmployee();

  await pimPage.createEmployee(
    employeeData.firstName,
    employeeData.middleName,
    employeeData.lastName
  );

  return {
    fullName: `${employeeData.firstName} ${employeeData.middleName} ${employeeData.lastName}`,
    ...employeeData
  };
}

module.exports = {
  createEmployee
};
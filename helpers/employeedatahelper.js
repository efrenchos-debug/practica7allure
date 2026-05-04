async function createEmployee(pimPage) {
  const firstName = 'Manuel';
  const middleName = 'Del Valle';
  const lastName = 'Marin' + Date.now(); // evita duplicados

  const fullName = `${firstName} ${middleName} ${lastName}`;

  await pimPage.openFromMenu();
  await pimPage.clickAddEmployee();
  await pimPage.createEmployee(firstName, middleName, lastName);

  return {
    firstName,
    middleName,
    lastName,
    fullName
  };
}

module.exports = { createEmployee };
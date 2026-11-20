export async function tableExists(qi, table) {
  return (await qi.showAllTables()).map(String).includes(table);
}

export async function columnExists(qi, table, column) {
  const description = await qi.describeTable(table);
  return Object.prototype.hasOwnProperty.call(description, column);
}

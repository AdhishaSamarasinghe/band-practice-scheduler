function splitCostEvenly(totalCost, members = []) {
  if (!Array.isArray(members) || members.length === 0) {
    return [];
  }

  const totalCents = Math.round(Number(totalCost) * 100);
  const baseCents = Math.floor(totalCents / members.length);
  const remainder = totalCents % members.length;

  return members.map((member, index) => ({
    member,
    amount: (baseCents + (index < remainder ? 1 : 0)) / 100,
  }));
}

module.exports = {
  splitCostEvenly,
};
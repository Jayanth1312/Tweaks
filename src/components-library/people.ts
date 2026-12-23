export const people = [
  { name: "Aria Wells", id: 47 },
  { name: "Noah Kim", id: 12 },
  { name: "Ada Moore", id: 32 },
  { name: "Leo Grant", id: 11 },
  { name: "Maya Rivers", id: 49 },
  { name: "Alex West", id: 53 },
  { name: "Ivy James", id: 44 },
  { name: "Max Lane", id: 68 },
  { name: "Tara Roy", id: 25 },
  { name: "Owen Reed", id: 14 },
].map((person) => ({
  ...person,
  src: `/images/portrait-${person.id}.jpg`,
  email: person.name.toLowerCase().replace(" ", ".") + "@example.com",
}))

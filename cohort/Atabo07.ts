interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const me: CohortMember = {
  name: "Esther Elimlim",
  location: "Turkana, Kenya",
  goals: [
    "Build full-stack apps with TypeScript",
    "Get comfortable with the Git workflow",
    "Ship a real project by the end of the course",
  ],
  githubUrl: "https://github.com/Atabo07",
};

function introduce(member: CohortMember): string {
  return `Hi, I'm ${member.name} from ${member.location}, and I'm here to ${member.goals[0].toLowerCase()}.`;
}

console.log(introduce(me));
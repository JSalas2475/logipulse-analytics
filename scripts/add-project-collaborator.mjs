import { writeFileSync, unlinkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const payload = {
  query: `mutation($projectId: ID!, $collaborators: [ProjectV2Collaborator!]!) {
    updateProjectV2Collaborators(input: {projectId: $projectId, collaborators: $collaborators}) {
      collaborators(first: 20) {
        nodes {
          ... on User { login }
        }
      }
    }
  }`,
  variables: {
    projectId: 'PVT_kwHOBkYXdM4BdOZA',
    collaborators: [{ userId: 'U_kgDODYshzg', role: 'READER' }],
  },
}

writeFileSync('project-collab.json', JSON.stringify(payload))
try {
  const out = execFileSync('gh', ['api', 'graphql', '--input', 'project-collab.json'], { encoding: 'utf8' })
  console.log(out)
} finally {
  try { unlinkSync('project-collab.json') } catch {}
}

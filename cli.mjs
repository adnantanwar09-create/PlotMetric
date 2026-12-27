import { readFile } from 'node:fs/promises'
import { compareScenarios, scenariosToCsv } from './scenarios.mjs'

const usage = 'Usage: node cli.mjs <input.json> [--format=json|csv]'
async function main(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log(usage)
    return
  }
  if (args.length < 1 || args.length > 2 || args[0].startsWith('-') ||
      (args[1] !== undefined && !['--format=json', '--format=csv'].includes(args[1])))
    throw new Error(usage)
  const data = JSON.parse(await readFile(args[0], 'utf8'))
  const output = args[1] === '--format=csv'
    ? scenariosToCsv(data)
    : JSON.stringify(compareScenarios(data), null, 2) + '\n'
  process.stdout.write(output)
}
main(process.argv.slice(2)).catch(error => {
  console.error('PlotMetric:', error.message)
  process.exitCode = 1
})

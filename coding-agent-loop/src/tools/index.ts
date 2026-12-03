import { listFiles } from './list-file.tools.js'
import { readFile } from './read-file.tools.js'
import { writeFileTool } from './write-file.tools.js'
import { editFile } from './edit-file.tools.js'
import { bash } from './bash.tools.js'

export const tools = {
  list_files: listFiles,
  read_file: readFile,
  write_file: writeFileTool,
  edit_file: editFile,
  bash,
}

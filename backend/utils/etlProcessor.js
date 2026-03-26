
const { spawn } = require('child_process');
const AppError = require('./AppError');

exports.runPythonETL = (dataToTransform) => {
  return new Promise((resolve, reject) => {
    // Ensure 'python' command is in your system's PATH, or provide full path to python executable
    // Adjust 'etl_script.py' path if it's not in the root of your project
    const pythonProcess = spawn('python', ['etl_script.py']);

    let transformedData = '';
    let errorOutput = '';

    // Send raw data to Python script's stdin
    pythonProcess.stdin.write(JSON.stringify(dataToTransform));
    pythonProcess.stdin.end(); // Important: end the stdin stream

    // Collect data from Python script's stdout
    pythonProcess.stdout.on('data', (data) => {
      transformedData += data.toString();
    });

    // Collect error output from Python script's stderr
    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString(); // Errors are typically on stderr
    });

    // Handle process close event
    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        // Python script exited with an error
        console.error(`Python script exited with code ${code}:`, errorOutput);
        return reject(new AppError(`ETL transformation failed in Python: ${errorOutput}`, 500));
      }
      try {
        // Attempt to parse the JSON output from Python
        resolve(JSON.parse(transformedData));
      } catch (e) {
        console.error('Failed to parse Python script output:', e.message, 'Raw output:', transformedData);
        reject(new AppError('Failed to parse data from Python ETL script.', 500));
      }
    });

    // Handle errors in spawning the Python process
    pythonProcess.on('error', (err) => {
      console.error(`Failed to start Python process: ${err.message}`);
      reject(new AppError(`Failed to start Python ETL process: ${err.message}`, 500));
    });
  });
};

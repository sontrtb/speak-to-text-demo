function chooseFile(callback: (file: File) => void) {
  const input = document.createElement("input");
  input.type = "file";

  input.onchange = (event: any) => {
    const file = event.target?.files[0];
    if (file) {
      callback(file);
    }
  };

  input.click();
}

export default chooseFile
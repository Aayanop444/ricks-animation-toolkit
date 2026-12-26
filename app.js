
/* ==========================================
   RICKS ANIMATION TOOLKIT
   Interactive Editor Controller v2
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
  const engine = window.ricksAnimation;
  const $ = id => document.getElementById(id);

  if (!engine || !$("animationCanvas")) {
    console.error("Ricks Toolkit engine or canvas missing.");
    return;
  }

  engine.init("animationCanvas");

  let selectedCharacter = null;
  let activeTool = "characters";

  const characterList = $("characterList");
  const status = $("statusText");
  const canvas = $("animationCanvas");

  // Create an interactive tool panel.
  const panel = document.createElement("div");
  panel.id = "toolPanel";
  panel.style.cssText = `
    margin-top:15px;
    padding:12px;
    border:1px solid #29354b;
    border-radius:10px;
    background:#192236;
    color:#edf2ff;
  `;

  const sidebar = document.querySelector(".sidebar");
  const tools = document.querySelector(".tool-list");

  if (tools) tools.after(panel);

  function message(text) {
    if (status) status.textContent = text;
  }

  function selected() {
    return engine.getCharacter(selectedCharacter);
  }

  function makeButton(text, action) {
    const button = document.createElement("button");
    button.textContent = text;
    button.style.cssText = "width:100%;margin:5px 0;";
    button.addEventListener("click", action);
    return button;
  }

  function makeLabel(text) {
    const label = document.createElement("label");
    label.textContent = text;
    label.style.cssText = "display:block;margin:12px 0 5px;";
    return label;
  }

  function makeRange(labelText, id, min, max, value, step, callback) {
    panel.appendChild(makeLabel(labelText));

    const input = document.createElement("input");
    input.type = "range";
    input.id = id;
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = value;
    input.style.width = "100%";

    input.addEventListener("input", () => {
      callback(Number(input.value));
    });

    panel.appendChild(input);
    return input;
  }

  function refreshCharacters() {
    if (!characterList) return;

    characterList.innerHTML = "";

    engine.characters.forEach((character, index) => {
      const button = document.createElement("button");

      button.className = "character-card";
      button.textContent = `🎭 Character ${index + 1}`;
      button.style.width = "100%";

      if (character.id === selectedCharacter) {
        button.classList.add("active");
      }

      button.addEventListener("click", () => {
        selectedCharacter = character.id;
        refreshCharacters();
        message(`Selected Character ${index + 1}`);
      });

      characterList.appendChild(button);
    });
  }

  function renderTool(name) {
    activeTool = name;
    panel.innerHTML = "";

    document.querySelectorAll(".tool-button").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.tool === name
      );
    });

    if (name === "characters") {
      panel.appendChild(makeLabel("CHARACTER MANAGEMENT"));

      panel.appendChild(makeButton("+ Add Character", () => {
        const character = engine.addCharacter({
          x: canvas.clientWidth / 2,
          y: canvas.clientHeight / 2,
          color: "#f2c18d",
          bodyColor: "#7864ee"
        });

        selectedCharacter = character.id;
        refreshCharacters();
        message("Character created");
      }));

      panel.appendChild(makeButton("Delete Selected", () => {
        if (!selectedCharacter) {
          message("Select a character first");
          return;
        }

        engine.removeCharacter(selectedCharacter);
        selectedCharacter = null;
        refreshCharacters();
        message("Character deleted");
      }));

      panel.appendChild(makeLabel("CHARACTER EXPRESSION"));

      const expression = document.createElement("select");

      [
        ["normal", "Normal"],
        ["happy", "Happy"],
        ["sad", "Sad"]
      ].forEach(([value, text]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        expression.appendChild(option);
      });

      expression.addEventListener("change", () => {
        if (!selectedCharacter) return;
        engine.setExpression(selectedCharacter, expression.value);
      });

      panel.appendChild(expression);
    }

    if (name === "animation") {
      panel.appendChild(makeLabel("ANIMATION PRESETS"));

      const movement = document.createElement("select");

      [
        ["idle", "Idle / Breathing"],
        ["walk", "Walking"],
        ["wave", "Waving"]
      ].forEach(([value, text]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = text;
        movement.appendChild(option);
      });

      movement.addEventListener("change", () => {
        if (!selectedCharacter) {
          message("Select a character first");
          return;
        }

        engine.setMovement(selectedCharacter, movement.value);
        message("Animation preset changed");
      });

      panel.appendChild(movement);

      panel.appendChild(makeLabel("PLAYBACK"));

      panel.appendChild(makeButton("▶ Play Animation", () => {
        engine.play();
        message("Animation playing");
      }));

      panel.appendChild(makeButton("Ⅱ Pause Animation", () => {
        engine.pause();
        message("Animation paused");
      }));

      panel.appendChild(makeButton("↺ Reset Animation", () => {
        engine.reset();
        message("Animation reset");
      }));

      makeRange(
        "Animation Speed",
        "toolSpeed",
        0.1,
        3,
        engine.speed,
        0.1,
        value => {
          engine.setSpeed(value);
          message(`Animation speed: ${value}x`);
        }
      );
    }

    if (name === "camera") {
      panel.appendChild(makeLabel("CAMERA CONTROLS"));

      makeRange(
        "Camera Zoom",
        "toolZoom",
        0.5,
        2,
        engine.zoom,
        0.1,
        value => {
          engine.setZoom(value);
          message(`Camera zoom: ${value}x`);
        }
      );

      makeRange(
        "Camera Rotation",
        "toolRotation",
        -180,
        180,
        engine.rotation,
        5,
        value => {
          engine.setRotation(value);
          message(`Camera rotation: ${value}°`);
        }
      );

      panel.appendChild(makeButton("Reset Camera", () => {
        engine.setZoom(1);
        engine.setRotation(0);

        $("toolZoom").value = 1;
        $("toolRotation").value = 0;

        message("Camera reset");
      }));
    }
  }

  // Connect the three sidebar tools.
  document.querySelectorAll(".tool-button").forEach((button, index) => {
    const names = ["characters", "animation", "camera"];

    button.dataset.tool = names[index];

    button.addEventListener("click", () => {
      renderTool(names[index]);
    });
  });

  // Top toolbar controls.
  $("playButton")?.addEventListener("click", () => {
    engine.play();
    message("Playing");
  });

  $("pauseButton")?.addEventListener("click", () => {
    engine.pause();
    message("Paused");
  });

  $("resetButton")?.addEventListener("click", () => {
    engine.reset();
    message("Animation reset");
  });

  $("mode2D")?.addEventListener("click", () => {
    engine.setMode("2D");
    $("mode2D").classList.add("active");
    $("mode3D")?.classList.remove("active");
    message("2D mode");
  });

  $("mode3D")?.addEventListener("click", () => {
    engine.setMode("3D");
    $("mode3D").classList.add("active");
    $("mode2D")?.classList.remove("active");
    message("3D-style preview mode");
  });

  $("speedControl")?.addEventListener("input", event => {
    engine.setSpeed(Number(event.target.value));
    if ($("speedValue")) {
      $("speedValue").textContent = `${event.target.value}x`;
    }
  });

  $("zoomControl")?.addEventListener("input", event => {
    engine.setZoom(Number(event.target.value));
    if ($("zoomValue")) {
      $("zoomValue").textContent = `${event.target.value}x`;
    }
  });

  $("rotationControl")?.addEventListener("input", event => {
    engine.setRotation(Number(event.target.value));
    if ($("rotationValue")) {
      $("rotationValue").textContent = `${event.target.value}°`;
    }
  });

  $("movementControl")?.addEventListener("change", event => {
    if (selectedCharacter) {
      engine.setMovement(selectedCharacter, event.target.value);
    }
  });

  $("expressionControl")?.addEventListener("change", event => {
    if (selectedCharacter) {
      engine.setExpression(selectedCharacter, event.target.value);
    }
  });

  $("characterColor")?.addEventListener("input", event => {
    const character = selected();
    if (!character) return;
    character.color = event.target.value;
    engine.draw();
  });

  $("bodyColor")?.addEventListener("input", event => {
    const character = selected();
    if (!character) return;
    character.bodyColor = event.target.value;
    engine.draw();
  });

  $("exportImage")?.addEventListener("click", () => {
    engine.exportImage();
    message("PNG exported");
  });

  $("exportProject")?.addEventListener("click", () => {
    const blob = new Blob([engine.exportScene()], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ricks-animation-project.json";
    link.click();
    URL.revokeObjectURL(url);
    message("Project exported");
  });

  $("importProjectButton")?.addEventListener("click", () => {
    $("importProject")?.click();
  });

  $("importProject")?.addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      if (engine.importScene(reader.result)) {
        selectedCharacter = engine.characters[0]?.id ?? null;
        refreshCharacters();
        message("Project imported");
      } else {
        message("Import failed");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  });

  // Canvas character selection.
  canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const character = [...engine.characters].reverse().find(item =>
      Math.abs(item.x - x) < 40 &&
      Math.abs(item.y - y) < 90
    );

    if (character) {
      selectedCharacter = character.id;
      refreshCharacters();
      message("Character selected");
    }
  });

  // Initial character.
  const character = engine.addCharacter({
    x: canvas.clientWidth / 2,
    y: canvas.clientHeight / 2,
    color: "#f2c18d",
    bodyColor: "#7864ee"
  });

  selectedCharacter = character.id;

  refreshCharacters();
  renderTool("characters");
  message("Ricks Animation Toolkit ready");

});

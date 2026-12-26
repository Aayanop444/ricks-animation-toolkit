
/* ==========================================
   RICKS ANIMATION TOOLKIT
   Main Application Controller
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
  const engine = window.ricksAnimation;

  if (!engine) {
    console.error("Animation engine not found.");
    return;
  }

  const $ = id => document.getElementById(id);

  const canvas = $("animationCanvas");

  if (!canvas) {
    console.error("Canvas element not found.");
    return;
  }

  engine.init("animationCanvas");

  let selectedCharacter = null;
  let characterCount = 0;

  const characterList = $("characterList");
  const status = $("statusText");

  function updateStatus(message) {
    if (status) status.textContent = message;
  }

  function refreshCharacters() {
    if (!characterList) return;

    characterList.innerHTML = "";

    engine.characters.forEach((character, index) => {
      const card = document.createElement("button");
      card.className = "character-card";
      card.textContent = `Character ${index + 1}`;

      if (selectedCharacter === character.id) {
        card.classList.add("active");
      }

      card.addEventListener("click", () => {
        selectedCharacter = character.id;
        refreshCharacters();
        updateStatus(`Selected Character ${index + 1}`);
      });

      characterList.appendChild(card);
    });
  }

  function getSelected() {
    return engine.getCharacter(selectedCharacter);
  }

  // Add a character
  $("addCharacter")?.addEventListener("click", () => {
    const character = engine.addCharacter({
      x: canvas.clientWidth / 2 + characterCount * 15,
      y: canvas.clientHeight / 2,
      color: "#f2c18d",
      bodyColor: "#4f8cff"
    });

    characterCount++;
    selectedCharacter = character.id;

    refreshCharacters();
    updateStatus("New character added");
  });

  // Delete selected character
  $("deleteCharacter")?.addEventListener("click", () => {
    if (!selectedCharacter) {
      updateStatus("Select a character first");
      return;
    }

    engine.removeCharacter(selectedCharacter);
    selectedCharacter = null;

    refreshCharacters();
    updateStatus("Character deleted");
  });

  // Playback
  $("playButton")?.addEventListener("click", () => {
    engine.play();
    updateStatus("Animation playing");
  });

  $("pauseButton")?.addEventListener("click", () => {
    engine.pause();
    updateStatus("Animation paused");
  });

  $("resetButton")?.addEventListener("click", () => {
    engine.reset();
    updateStatus("Animation reset");
  });

  // 2D / 3D mode
  $("mode2D")?.addEventListener("click", () => {
    engine.setMode("2D");
    $("mode2D").classList.add("active");
    $("mode3D")?.classList.remove("active");
    updateStatus("2D mode selected");
  });

  $("mode3D")?.addEventListener("click", () => {
    engine.setMode("3D");
    $("mode3D").classList.add("active");
    $("mode2D")?.classList.remove("active");
    updateStatus("3D-style preview selected");
  });

  // Speed control
  $("speedControl")?.addEventListener("input", event => {
    engine.setSpeed(Number(event.target.value));

    if ($("speedValue")) {
      $("speedValue").textContent =
        `${Number(event.target.value).toFixed(1)}x`;
    }
  });

  // Zoom control
  $("zoomControl")?.addEventListener("input", event => {
    engine.setZoom(Number(event.target.value));

    if ($("zoomValue")) {
      $("zoomValue").textContent =
        `${Number(event.target.value).toFixed(1)}x`;
    }
  });

  // Camera rotation
  $("rotationControl")?.addEventListener("input", event => {
    engine.setRotation(Number(event.target.value));

    if ($("rotationValue")) {
      $("rotationValue").textContent =
        `${event.target.value}°`;
    }
  });

  // Movement presets
  $("movementControl")?.addEventListener("change", event => {
    if (!selectedCharacter) return;

    engine.setMovement(
      selectedCharacter,
      event.target.value
    );

    updateStatus("Movement updated");
  });

  // Facial expressions
  $("expressionControl")?.addEventListener("change", event => {
    if (!selectedCharacter) return;

    engine.setExpression(
      selectedCharacter,
      event.target.value
    );

    updateStatus("Expression updated");
  });

  // Character colour
  $("characterColor")?.addEventListener("input", event => {
    const character = getSelected();
    if (!character) return;

    character.color = event.target.value;
    engine.draw();
  });

  // Body colour
  $("bodyColor")?.addEventListener("input", event => {
    const character = getSelected();
    if (!character) return;

    character.bodyColor = event.target.value;
    engine.draw();
  });

  // Export image
  $("exportImage")?.addEventListener("click", () => {
    engine.exportImage();
    updateStatus("Scene image exported");
  });

  // Export project JSON
  $("exportProject")?.addEventListener("click", () => {
    const data = engine.exportScene();
    const blob = new Blob([data], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ricks-animation-project.json";
    link.click();

    URL.revokeObjectURL(url);
    updateStatus("Project exported");
  });

  // Import project JSON
  $("importProject")?.addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const success = engine.importScene(reader.result);

      if (success) {
        selectedCharacter = engine.characters[0]?.id ?? null;
        refreshCharacters();
        updateStatus("Project imported successfully");
      } else {
        updateStatus("Could not import project");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  });

  // Click canvas to select and move characters
  canvas.addEventListener("click", event => {
    const rect = canvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const character = [...engine.characters]
      .reverse()
      .find(item => {
        return Math.abs(item.x - x) < 40 &&
               Math.abs(item.y - y) < 90;
      });

    if (character) {
      selectedCharacter = character.id;
      refreshCharacters();
      updateStatus("Character selected");
    }
  });

  // Initial character
  const initialCharacter = engine.addCharacter({
    x: canvas.clientWidth / 2,
    y: canvas.clientHeight / 2,
    color: "#f0bd8d",
    bodyColor: "#7864ee"
  });

  selectedCharacter = initialCharacter.id;
  refreshCharacters();

  updateStatus("Ricks Animation Toolkit ready");
});

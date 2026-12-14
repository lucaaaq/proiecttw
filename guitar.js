window.onload = function() {

    const neck = document.getElementById('guitar-neck');
    const infoAcord = document.getElementById('info-acord');
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    let dateAcorduri = []; 
    let acordCurent = null; 

    // ajax preluare date json
    function incarcaDate() {
        fetch('chords.json')
            .then(function(response) { return response.json(); })
            .then(function(data) {
                dateAcorduri = data.acorduri;
                console.log("Date încărcate:", dateAcorduri);
            })
            .catch(function(error) { console.error("Eroare JSON:", error); });
    }
    incarcaDate(); 

    //elemente si manipulare dom
    for (let i = 0; i < 5; i++) {
        let coarda = document.createElement('div');
        coarda.classList.add('string'); 
        coarda.dataset.index = i; 
        
        coarda.addEventListener('mouseenter', function(event) {
            cantaNota(event.target);
        });

        // stop propagation
        coarda.addEventListener('click', function(event) {
            event.stopPropagation(); 
            cantaNota(event.target);
        });

        neck.appendChild(coarda);
    }

    neck.addEventListener('click', function() {
        console.log("Clicked the freatboard area.");
    });

    // modificarea stilului
    document.getElementById('btn-light').addEventListener('click', function() {
        neck.classList.remove('heavy');
        neck.classList.add('light');
    });

    document.getElementById('btn-heavy').addEventListener('click', function() {
        neck.classList.remove('light');
        neck.classList.add('heavy');
    });

    // getComputedStyle
    function cantaNota(elementCoarda) {
        if (!acordCurent) return;

        const stil = window.getComputedStyle(elementCoarda);
        const grosime = parseFloat(stil.getPropertyValue('height')); 
        
        let index = elementCoarda.dataset.index;
        let frecventa = acordCurent.frecvente[index];

        if (frecventa) {
            let osc = audioCtx.createOscillator();
            let gain = audioCtx.createGain();
            
            osc.frequency.value = frecventa; 
            
            let volumSlider = document.getElementById('volum-slider').value;
            let factor = (grosime > 4) ? 1.3 : 0.9;

            gain.gain.value = volumSlider * factor;

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            
            // setTimeout
            setTimeout(function() { osc.stop(); }, 500);

            vibreazaCoarda(elementCoarda);
        }
    }

    function vibreazaCoarda(element) {
        element.classList.add('active');
        // random
        let deplasare = Math.floor(Math.random() * 10) - 5; 
        element.style.transform = "translateY(" + deplasare + "px)";

        setTimeout(function() {
            element.classList.remove('active');
            element.style.transform = "translateY(0px)";
        }, 100);
    }

    // tastatura
    document.addEventListener('keydown', function(event) {
        const acordGasit = dateAcorduri.find(item => item.tasta === event.code);
        if (acordGasit) {
            acordCurent = acordGasit;
            infoAcord.innerText = "Current Chord: " + acordCurent.nume;
            infoAcord.style.color = "#a33a12";
        }
    });

    document.addEventListener('keyup', function() {
        acordCurent = null;
        infoAcord.innerText = "Current Chord: -";
        infoAcord.style.color = "#f0f0f0";
    });

    // setInterval
    let intervalMetronom = null;
    document.getElementById('checkbox-metronom').addEventListener('change', function(e) {
        if (e.target.checked) {
            intervalMetronom = setInterval(function() {
                let osc = audioCtx.createOscillator();
                osc.frequency.value = 800;
                osc.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.05);
            }, 1000); 
        } else {
            clearInterval(intervalMetronom);
        }
    });

    // regex + localStorage
    const zonaLogin = document.getElementById('zona-login');
    const zonaUser = document.getElementById('zona-user');

    document.getElementById('btn-login').addEventListener('click', function() {
        let inputVal = document.getElementById('input-nume').value;
        let regexNume = /^[a-zA-Z]+$/;

        if (regexNume.test(inputVal)) {
            localStorage.setItem('user_chitara', inputVal);
            localStorage.setItem('timp_login', new Date().toLocaleTimeString());
            verificaSesiune();
        } else {
            alert("Invalid username! Use letters only.");
        }
    });

    document.getElementById('btn-logout').addEventListener('click', function() {
        localStorage.removeItem('user_chitara');
        verificaSesiune();
    });

    function verificaSesiune() {
        let user = localStorage.getItem('user_chitara');
        if (user) {
            zonaLogin.classList.add('hidden');
            zonaUser.classList.remove('hidden');
            document.getElementById('nume-user-afisat').innerText = user;
            document.getElementById('timp-login').innerText = localStorage.getItem('timp_login');
        } else {
            zonaLogin.classList.remove('hidden');
            zonaUser.classList.add('hidden');
        }
    }
    verificaSesiune();

    // LocalStorage + stergere elemente
    function randeazaPreseturi() {
        const lista = document.getElementById('lista-preseturi');
        lista.innerHTML = ''; 

        let preseturi = JSON.parse(localStorage.getItem('colectie_preseturi')) || [];

        preseturi.forEach(function(item) {
            let li = document.createElement('li');
            li.innerHTML = `<span>${item.nume}</span>`;
            
            let btnSterge = document.createElement('button');
            btnSterge.innerText = "X"; 
            
            btnSterge.addEventListener('click', function() {
                stergePreset(item.id);
            });

            li.appendChild(btnSterge);
            lista.appendChild(li);
        });
    }

    function stergePreset(id) {
        let preseturi = JSON.parse(localStorage.getItem('colectie_preseturi')) || [];
        let preseturiNoi = preseturi.filter(p => p.id !== id);
        localStorage.setItem('colectie_preseturi', JSON.stringify(preseturiNoi));
        randeazaPreseturi();
    }

    document.getElementById('btn-salvare-preset').addEventListener('click', function() {
        let val = document.getElementById('nume-preset').value;
        if (val.length >= 3) {
            let preseturi = JSON.parse(localStorage.getItem('colectie_preseturi')) || [];
            preseturi.push({ id: Date.now(), nume: val });
            localStorage.setItem('colectie_preseturi', JSON.stringify(preseturi));
            document.getElementById('nume-preset').value = '';
            randeazaPreseturi();
        } else {
            alert("Min. 3 characters required!");
        }
    });

    randeazaPreseturi();
};
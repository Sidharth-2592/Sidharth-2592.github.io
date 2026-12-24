/* Everything the page lists lives here. Edit this file to add papers, patents, talks or PCB photos. */
window.SITE = {
  /* tags: emg (EMG & prosthetics), eeg (EEG & BCI), img (medical imaging), phys (physiological sensing), ml (AI / ML), hw (hardware & sensors) */
  publications: [
    { y: 2026, t: "NeuroKinect: A Deep Learning Framework for Hand Kinematics Reconstruction From EEG Signals", v: "IEEE Transactions on Medical Robotics and Bionics", doi: "10.1109/TMRB.2026.3699211", tags: ["eeg", "ml"], star: true },
    { y: 2025, t: "Explainable AI-Guided Optimization of EMG Channels and Features for Precise Hand Gesture Classification: A SHAP-Based Study", v: "IEEE Transactions on Medical Robotics and Bionics", doi: "10.1109/TMRB.2024.3504007", tags: ["emg", "ml"], star: true },
    { y: 2025, t: "Survey on Deep Learning and Explainable AI for Magnetic Resonance Imaging Based Alzheimer's Disease Classification", v: "TechRxiv preprint", doi: "10.36227/techrxiv.176231563.32545081/v1", tags: ["img", "ml"] },
    { y: 2024, t: "Enhanced EMG-Based Hand Gesture Classification in Real-World Scenarios: Mitigating Dynamic Factors With Tempo-Spatial Wavelet Transform and Deep Learning", v: "IEEE Transactions on Medical Robotics and Bionics", doi: "10.1109/TMRB.2024.3408896", tags: ["emg", "ml"], star: true },
    { y: 2024, t: "Enhancing Gesture Classification Using Active EMG Band and Advanced Feature Extraction Technique", v: "IEEE Sensors Journal", doi: "10.1109/JSEN.2023.3344700", tags: ["emg", "hw"] },
    { y: 2023, t: "Source Aware Deep Learning Framework for Hand Kinematic Reconstruction Using EEG Signal", v: "IEEE Transactions on Cybernetics", a: "S. Pancholi, A. Giri, A. Jain, L. Kumar, S. Roy", doi: "10.1109/TCYB.2022.3166604", tags: ["eeg", "ml"], star: true },
    { y: 2023, t: "Optimizing Bio-Sensor Design With Support Vector Regression Technique for AlGaN/GaN MOS–HEMT", v: "IEEE Sensors Letters", doi: "10.1109/LSENS.2023.3307064", tags: ["hw", "ml"] },
    { y: 2023, t: "Advancing Brain-Computer Interface System Performance in Hand Trajectory Estimation with NeuroKinect", v: "TechRxiv preprint", doi: "10.36227/techrxiv.23747640.v1", tags: ["eeg"] },
    { y: 2023, t: "Active Surface Electromyogram (sEMG) Electrodes Band with Enhanced Features Based Technique for Hand Gesture Classification", v: "TechRxiv preprint", doi: "10.36227/techrxiv.22093685", tags: ["emg", "hw"] },
    { y: 2022, t: "DLPR: Deep Learning-Based Enhanced Pattern Recognition Framework for Improved Myoelectric Prosthesis Control", v: "IEEE Transactions on Medical Robotics and Bionics", doi: "10.1109/TMRB.2022.3216957", tags: ["emg", "ml"], star: true },
    { y: 2022, t: "Advanced Energy Kernel-Based Feature Extraction Scheme for Improved EMG-PR-Based Prosthesis Control Against Force Variation", v: "IEEE Transactions on Cybernetics", a: "S. Pancholi, A. M. Joshi", doi: "10.1109/TCYB.2020.3016595", tags: ["emg"], star: true },
    { y: 2022, t: "Heart Rate and Blood Pressure Measurement Based on Photoplethysmogram Signal Using Fast Fourier Transform", v: "Computers & Electrical Engineering", a: "A. Sharma, R. S. Tanwar, Y. Singh, A. Sharma, S. Daudra, G. Singal, T. R. Gadekallu, S. Pancholi", doi: "10.1016/j.compeleceng.2022.108057", tags: ["phys"] },
    { y: 2021, t: "Novel Time Domain Based Upper-Limb Prosthesis Control Using Incremental Learning Approach", v: "arXiv", a: "S. Pancholi, A. M. Joshi", doi: "10.48550/arXiv.2109.04194", tags: ["emg", "ml"] },
    { y: 2021, t: "A Visual Domain Transfer Learning Approach for Heartbeat Sound Classification", v: "arXiv", a: "U. Mukherjee, S. Pancholi", doi: "10.48550/arXiv.2107.13237", tags: ["phys", "ml"] },
    { y: 2021, t: "Classification of Upper Arm Movements from EEG Signals Using Machine Learning with ICA Analysis", v: "arXiv", a: "P. Kokate, S. Pancholi, A. M. Joshi", doi: "10.48550/arXiv.2107.08514", tags: ["eeg", "ml"] },
    { y: 2021, t: "T-BERT: Model for Sentiment Analysis of Micro-blogs Integrating Topic Model and BERT", v: "arXiv", a: "S. Palani, P. Rajagopal, S. Pancholi", doi: "10.48550/arXiv.2106.01097", tags: ["ml"] },
    { y: 2020, t: "Improved Classification Scheme Using Fused Wavelet Packet Transform Based Features for Intelligent Myoelectric Prostheses", v: "IEEE Transactions on Industrial Electronics", a: "S. Pancholi, A. M. Joshi", doi: "10.1109/TIE.2019.2946536", tags: ["emg"], star: true },
    { y: 2020, t: "A Fast and Accurate Deep Learning Framework for EMG-PR Based Upper-Limb Prosthesis Control", v: "IEEE iSES", a: "S. Pancholi, A. M. Joshi", doi: "10.1109/iSES50453.2020.00053", tags: ["emg", "ml"] },
    { y: 2019, t: "Time Derivative Moments Based Feature Extraction Approach for Recognition of Upper Limb Motions Using EMG", v: "IEEE Sensors Letters", doi: "10.1109/LSENS.2019.2906386", tags: ["emg"] },
    { y: 2019, t: "Electromyography-Based Hand Gesture Recognition System for Upper Limb Amputees", v: "IEEE Sensors Letters", doi: "10.1109/LSENS.2019.2898257", tags: ["emg", "hw"] },
    { y: 2019, t: "A Novel Time-Domain Based Feature for EMG-PR Prosthetic and Rehabilitation Application", v: "IEEE EMBC", a: "S. Pancholi, P. Jain, A. Varghese, A. M. Joshi", doi: "10.1109/EMBC.2019.8857399", tags: ["emg"] },
    { y: 2019, t: "An IoMT Based Non-Invasive Precise Blood Glucose Measurement System", v: "IEEE iSES", a: "P. Jain, S. Pancholi, A. M. Joshi", doi: "10.1109/iSES47678.2019.00034", tags: ["phys", "hw"] },
    { y: 2018, t: "Portable EMG Data Acquisition Module for Upper Limb Prosthesis Application", v: "IEEE Sensors Journal", doi: "10.1109/JSEN.2018.2809458", tags: ["emg", "hw"], star: true },
    { y: 2016, t: "Development of Low Cost EMG Data Acquisition System for Arm Activities Recognition", v: "IEEE ICACCI", a: "S. Pancholi, R. Agarwal", doi: "10.1109/ICACCI.2016.7732427", tags: ["emg", "hw"] },
  ],

  /* Add each US patent: { no: "US 11,xxx,xxx B2", t: "Title", y: 2025, url: "https://patents.google.com/patent/US..." } */
  patents: [],

  /* Lectures, talks and online classes: { t: "Title", where: "Event / platform", y: 2025, url: "https://..." } */
  talks: [],

  /* Your own PCB photos: put the files in assets/pcb/ and list them: { src: "assets/pcb/emg-v2.jpg", t: "8-channel EMG front-end", note: "ADS1298 · 24-bit · BLE" } */
  pcbs: [],

  /* Open-licence images used on the page (credited in the footer). */
  images: {
    oct: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/SD-OCT_Macula_Cross-Section.png/1280px-SD-OCT_Macula_Cross-Section.png", credit: "SD-OCT macula cross-section · Wies6014 · CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:SD-OCT_Macula_Cross-Section.png" },
    fundus: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Fundus_photograph_of_normal_left_eye.jpg/1280px-Fundus_photograph_of_normal_left_eye.jpg", credit: "Fundus, normal left eye · Mikael Häggström · CC0", page: "https://commons.wikimedia.org/wiki/File:Fundus_photograph_of_normal_left_eye.jpg" },
    dr: { src: "https://upload.wikimedia.org/wikipedia/commons/0/07/Fundus_-_diabetic_retinopathy.png", credit: "Fundus, diabetic retinopathy · Hao S., Liu C., Li N. et al. · CC BY 4.0", page: "https://commons.wikimedia.org/wiki/File:Fundus_-_diabetic_retinopathy.png" },
    ct: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Computed_tomography_of_human_brain_-_large.png/1280px-Computed_tomography_of_human_brain_-_large.png", credit: "Head CT · Dept. of Radiology, Uppsala University Hospital · CC0", page: "https://commons.wikimedia.org/wiki/File:Computed_tomography_of_human_brain_-_large.png" },
    xray: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Normal_posteroanterior_%28PA%29_chest_radiograph_%28X-ray%29.jpg/1280px-Normal_posteroanterior_%28PA%29_chest_radiograph_%28X-ray%29.jpg", credit: "PA chest X-ray · Mikael Häggström · CC0", page: "https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg" },
    openbci: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Openbci-brain-computer-interface-by-omphalosskeptic.png/1280px-Openbci-brain-computer-interface-by-omphalosskeptic.png", credit: "OpenBCI 32-bit EEG board · Omphalosskeptic · CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Openbci-brain-computer-interface-by-omphalosskeptic.png" },
    eegcap: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/EEG_Recording_Cap.jpg/1280px-EEG_Recording_Cap.jpg", credit: "EEG recording cap · Chris Hope · CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:EEG_Recording_Cap.jpg" },
    headset: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/UCM3.jpg/1280px-UCM3.jpg", credit: "Ultracortex Mark III EEG headset · Conorrussomanno · CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:UCM3.jpg" },
    ekg: { src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/OpenBCI_Screenshot_of_a_Basic_EKG.png/1280px-OpenBCI_Screenshot_of_a_Basic_EKG.png", credit: "OpenBCI GUI, basic EKG · Omphalosskeptic · CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:OpenBCI_Screenshot_of_a_Basic_EKG.png" },
    mri: { src: "https://upload.wikimedia.org/wikipedia/commons/3/36/MRI_head_side.jpg", credit: "Sagittal head MRI · TheBrain, Wikimedia Commons · CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:MRI_head_side.jpg" },
  },
};

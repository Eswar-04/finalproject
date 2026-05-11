export const extractVideoFrames = (videoFile: File, frameCount: number): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = URL.createObjectURL(videoFile);

    video.onloadedmetadata = () => {
      const duration = video.duration;
      const interval = duration / frameCount;
      const frames: string[] = [];
      let currentTime = 0;

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      video.onseeked = async () => {
        if (context) {
          // Resize to a maximum dimension of 720px to keep payload size reasonable
          const maxDim = 720;
          let width = video.videoWidth;
          let height = video.videoHeight;

          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          context.drawImage(video, 0, 0, width, height);
          frames.push(canvas.toDataURL('image/jpeg', 0.7)); // Use 0.7 quality to further reduce size
        }

        currentTime += interval;

        if (currentTime <= duration) {
          video.currentTime = currentTime;
        } else {
          URL.revokeObjectURL(video.src);
          resolve(frames);
        }
      };

      video.currentTime = 0;
    };

    video.onerror = (err) => {
      reject(new Error('Failed to load video metadata: ' + err));
    };
  });
};

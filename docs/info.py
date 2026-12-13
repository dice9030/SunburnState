import cv2
c=cv2.VideoCapture("video/sunburn-state.mp4")
print(c.get(5),c.get(7),c.get(3),c.get(4))

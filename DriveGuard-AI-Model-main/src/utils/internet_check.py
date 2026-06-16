import socket

def is_internet_available():
    try:
        socket.create_connection(( "8.8.8.8" , 53) , timeout=1)
        return True
    except:
        print("No Internet Available.")
        return False